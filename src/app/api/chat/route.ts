import { recordUsage } from "@/lib/ai/analytics/record-usage";
import { CITATION_SYSTEM_PROMPT, DOCUMENT_SYSTEM_PROMPT, ERROR_SYSTEM_PROMPT, GENERAL_SYSTEM_PROMPT, models, requestSchema } from "@/lib/ai/models";
import { tools } from "@/lib/ai/tools";
import { createLimitedWebSearch } from "@/lib/ai/tools/web-search";
import { createSearchDocuments } from "@/lib/ai/tools/search-documents";
import { isTrustedOrigin } from "@/lib/auth/origin";
import { getSession } from "@/lib/auth/session";
import { saveMessage } from "@/lib/db/messages";
import { prisma } from "@/lib/db/prisma";
import {
  consumeStream,
  convertToModelMessages,
  createUIMessageStreamResponse,
  pruneMessages,
  stepCountIs,
  streamText,
  toUIMessageStream,
  validateUIMessages,
} from "ai";
import { randomUUID } from "node:crypto";

export async function POST(request: Request) {
  const session = await getSession();

  if (!isTrustedOrigin(request)) return Response.json({ error: "Forbidden" }, { status: 403 });

  if (!session) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = requestSchema.safeParse(await request.json());

  if (!parsed.success) {
    return Response.json(
      {
        error: "Neplatný požadavek.",
      },
      { status: 400 },
    );
  }

  const { model, messages, conversationId } = parsed.data;

  if (!(model in models)) {
    return Response.json(
      {
        error: "Neplatně zvolený model.",
      },
      { status: 400 },
    );
  }

  const validatedMessages = await validateUIMessages({ messages });
  const lastMessage = validatedMessages.at(-1);

  if (!lastMessage || lastMessage.role !== "user") {
    return Response.json({ error: "Chybí uživatelská zpráva." }, { status: 400 });
  }

  const firstText = lastMessage.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join(" ");

  await prisma.conversation.upsert({
    where: { id: conversationId, userId: session.user.id },
    create: {
      id: conversationId,
      title: firstText.slice(0, 100) || "Nová konverzace",
      userId: session.user.id,
    },
    update: {},
  });

  await saveMessage(conversationId, lastMessage);

  const selectedModel = models[model];
  const modelMessages = pruneMessages({
    messages: await convertToModelMessages(validatedMessages),
    reasoning: "all",
  });
  const assistantMessageId = randomUUID();
  const generationStartedAt = performance.now();

  const result = streamText({
    model: selectedModel,
    messages: modelMessages,
    maxOutputTokens: 5_000,
    instructions: `
      ${GENERAL_SYSTEM_PROMPT.replaceAll("{{model}}", selectedModel.modelId)}
      ${ERROR_SYSTEM_PROMPT}
      ${DOCUMENT_SYSTEM_PROMPT}
      ${CITATION_SYSTEM_PROMPT}
    `,
    tools: {
      ...tools,
      webSearch: createLimitedWebSearch(2),
      searchDocuments: createSearchDocuments(session.user.id),
    },
    stopWhen: stepCountIs(3),
    prepareStep: ({ stepNumber }) => {
      if (stepNumber === 2) {
        return {
          activeTools: [],
          toolChoice: "none",
        };
      }
    },
    onStepEnd: ({ stepNumber, finishReason, usage, toolCalls, toolResults }) => {
      if (process.env.NODE_ENV !== "development") return;

      //console.log("[AGENT]", {
      //  step: stepNumber + 1,
      //  finishReason,
      //  usage,
      //  tools: toolCalls.map((call) => call.toolName),
      //  toolResultChars: JSON.stringify(toolResults).length,
      //});
    },
    onEnd: async ({ usage, steps, finishReason }) => {
      const durationMs = Math.round(performance.now() - generationStartedAt);
      try {
        await recordUsage({
          conversationId: conversationId,
          messageId: assistantMessageId,
          model: selectedModel,
          usage: usage,
          steps: steps,
          durationMs: durationMs,
          finishReason: finishReason,
        });
      } catch (err) {
        console.error("[ANALYTICT]", err);
      }
    },
    onError: ({ error }) => {
      console.log("[AI STREAM ERROR]", error);
    },
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({
      stream: result.stream,
      originalMessages: validatedMessages,
      generateMessageId: () => assistantMessageId,
      messageMetadata: ({ part }) => {
        if (part.type === "finish") return { usage: part.totalUsage, model: model };
      },
      onEnd: async ({ responseMessage, isAborted, finishReason }) => {
        if (!isAborted && finishReason !== "error") await saveMessage(conversationId, responseMessage);
      },
    }),
    consumeSseStream: consumeStream,
  });
}
