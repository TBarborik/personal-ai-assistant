import "server-only";
import { prisma } from "./prisma";
import { validateUIMessages } from "ai";
import { AppUIMessage } from "../ai/types";

export async function createConversation(title: string = "Nová konverzace") {
  return prisma.conversation.create({
    data: { title },
  });
}

export async function getConversation(id: string, userId: string) {
  return prisma.conversation.findUnique({
    where: { id: id, userId: userId },
    include: {
      messages: {
        orderBy: {
          createdAt: "asc",
        },
      },
    },
  });
}

export async function getConversationMessages(id: string, userId: string) {
  const conversation = await getConversation(id, userId);

  if (!conversation) return null;

  const messages = conversation.messages.map((message) => ({
    id: message.id,
    role: message.role,
    parts: message.parts,
    metadata: message.metadata ?? undefined,
  }));

  return validateUIMessages<AppUIMessage>({
    messages: messages,
  });
}

export async function listConversations(userId: string, limit: number | null = null) {
  return prisma.conversation.findMany({
    select: {
      id: true,
      title: true,
      updatedAt: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
    where: {
      userId: userId,
    },
    take: limit ?? undefined,
  });
}
