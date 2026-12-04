"use client";

import { cn } from "@/lib/utils";
import { ChatStatus, ToolUIPart, UIMessage } from "ai";
import { Streamdown } from "streamdown";
import { useEffect, useLayoutEffect, useRef } from "react";
import { isNearBottom, scrollToBottom } from "@/lib/scroll";
import { ToolTrace } from "./tool-trace";
import { AppUIMessage } from "@/lib/ai/types";
import { DocumentSearchResult } from "@/lib/ai/schemas/document-search";
import { getDocumentSources } from "@/lib/ai/get-document-sources";
import { MessageText } from "./message-text";

export type SimpleMessage = {
  id: string;
  role: UIMessage["role"];
  content: string;
};

type ChatMessagesProps = {
  messages: (SimpleMessage | UIMessage)[];
  conversationId: string;
  status: ChatStatus;
};

export function ChatMessages({
  messages,
  conversationId,
  status,
}: ChatMessagesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const autoScrollRef = useRef(true);

  const handleScroll = () => {
    if (containerRef.current)
      autoScrollRef.current = isNearBottom(containerRef.current);
  };

  useLayoutEffect(() => {
    autoScrollRef.current = true;
    scrollToBottom(containerRef.current, true);
  }, [conversationId]);

  useEffect(() => {
    if (autoScrollRef.current) scrollToBottom(containerRef.current);
  }, [messages]);

  return (
    <div
      className="min-h-0 w-full flex-1 overflow-y-auto px-4 py-6"
      ref={containerRef}
      onScroll={handleScroll}
    >
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        {messages.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-20 text-center">
            <p className="eyebrow">Osobní asistent</p>
            <h2 className="text-[32px] leading-[1.4]">S čím ti mohu pomoci?</h2>
            <p className="text-muted-foreground">
              Zeptej se nebo prohledej svoje dokumenty.
            </p>
          </div>
        )}
        {messages.map((message, msgIdx) => {
          const sources = "parts" in message ? getDocumentSources(message as AppUIMessage) : new Map<string, DocumentSearchResult>();

          return (
            <div
              key={message.id}
              className={cn({
                "flex justify-end": message.role === "user",
                "flex justify-start": message.role === "assistant",
              })}
            >
              <div
                className={cn([
                  "max-w-[85%] flex flex-col gap-2 rounded-lg",
                  {
                    "bg-foreground px-4 py-3 text-background":
                      message.role === "user",
                    "border bg-card px-6 py-4 shadow-universal":
                      message.role === "assistant",
                  },
                ])}
              >
                {message.role === "assistant" && <p className="eyebrow">Asistent</p>}
                {"content" in message ? (
                  <p>{message.content}</p>
                ) : (
                  message.parts.map((part, idx) => (
                    <Message part={part} key={idx} status={status} sources={sources} />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Message({
  part,
  status,
  sources,
}: {
  part: AppUIMessage["parts"][number];
  status?: ChatStatus;
  sources: Map<string, DocumentSearchResult>;
}) {
  if (part.type === "text") {
    return (
      <MessageText text={part.text} sources={sources} straming={status === "streaming"} />
    );
  } else if (part.type.startsWith("tool-")) {
    return <ToolTrace part={part as ToolUIPart} />;
  }

  return null;
}
