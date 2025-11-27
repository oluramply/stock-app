import { eq } from "drizzle-orm";
import { Fragment } from "react";
import AIChat from "@/components/ai/chat";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/server/db/drizzle";
import { Message } from "@/lib/server/db/schema";

const Page = async () => {
  const clerk = await auth();

  const history = await db.query.Message.findMany({
    columns: { message: true },
    where: eq(Message.userId, clerk.userId!),
  });

  const initialMessages = history.map((h) => h.message);

  return <AIChat initialMessages={initialMessages} />;
};

export default Page;
