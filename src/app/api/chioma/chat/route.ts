import { desc, eq } from "drizzle-orm";
import * as api from "@/lib/server/api";
import { openai } from "@ai-sdk/openai";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/server/db/drizzle";
import { Message } from "@/lib/server/db/schema";
import { withErrorHandler } from "@/lib/server/middleware";
import { streamText, UIMessage, convertToModelMessages, createIdGenerator, validateUIMessages } from "ai";

interface IBody {
  message: UIMessage;
}

export const maxDuration = 30;

export const POST = withErrorHandler(async (req: Request) => {
  const body: IBody = await req.json();

  const clerk = await auth();
  if (!clerk.userId) return api.json(api.ErrorResponse("unauthorized"));

  const validated = await validateUIMessages({ messages: [body.message] });
  const message = validated[0];

  await db
    .insert(Message)
    .values({ providerId: message.id, userId: clerk.userId, message })
    .onConflictDoUpdate({ target: [Message.providerId], set: { message } });

  const history = await db.query.Message.findMany({
    limit: 20,
    columns: { message: true },
    orderBy: desc(Message.createdAt),
    where: eq(Message.userId, clerk.userId),
  });

  const messages = history.map((h) => h.message).reverse();

  const result = streamText({
    model: openai("gpt-4o"),
    messages: convertToModelMessages(messages),
    system: "You are a helpful, honest, and knowledgeable AI assistant that provides clear, concise, and safe answers.",
  });

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    generateMessageId: createIdGenerator({ prefix: "msgs", size: 16 }),

    onFinish: async ({ responseMessage: message }) => {
      await db.insert(Message).values({ message, userId: clerk.userId, providerId: message.id });
    },
  });
});
