"use client";

import { useState } from "react";
import Container from "../container";
import ChatThread from "./chat-thread";
import { useChat } from "@ai-sdk/react";
import ChatComposer from "./chat-composer";
import { PromptInputMessage } from "../input";
import { createIdGenerator, DefaultChatTransport, UIMessage } from "ai";
import { Conversation, ConversationScrollButton } from "../conversation";

interface IProps {
  initialMessages: UIMessage[];
}

const AIChat = ({ initialMessages }: IProps) => {
  const [input, setInput] = useState("");

  const { messages, sendMessage, status } = useChat({
    messages: initialMessages,
    generateId: createIdGenerator({ prefix: "msgc", size: 16 }),
    transport: new DefaultChatTransport({
      api: "/api/chioma/chat",
      prepareSendMessagesRequest({ messages }) {
        return { body: { message: messages[messages.length - 1] } };
      },
    }),
  });

  const isStreaming = status === "streaming";
  const isSubmitted = status === "submitted";
  const lastMessage = messages[messages.length - 1] || { parts: [] };

  const lastMessageText = lastMessage.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text)
    .join("")
    .trim();

  const isLoading = isStreaming && !lastMessageText;

  const handleSubmit = (message: PromptInputMessage) => {
    const files = message.files;
    const text = message.text.trim();

    const hasText = Boolean(text);
    const hasAttachments = Boolean(message.files?.length);

    if (status !== "ready") return;
    if (!(hasText || hasAttachments)) return;

    sendMessage({ text, files });
    setInput("");
  };

  return (
    <Container>
      <Conversation>
        <ChatThread messages={messages} isLoading={isLoading} isSubmitted={isSubmitted} />
      </Conversation>

      <ConversationScrollButton />

      <ChatComposer inputValue={input} status={status} onInputChange={setInput} onSubmit={handleSubmit} />
    </Container>
  );
};

export default AIChat;
