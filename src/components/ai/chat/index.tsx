"use client";

import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
  MessageBotAvatar,
  MessageAttachment,
} from "../message";
import { cn } from "@/lib/utils";
import Container from "../container";
import { useChat } from "@ai-sdk/react";
import Hidden from "@/components/hidden";
import { Fragment, useState } from "react";
import { CopyIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";
import { Conversation, ConversationScrollButton } from "../conversation";
import { createIdGenerator, DefaultChatTransport, UIMessage } from "ai";

interface IProps {
  initialMessages: UIMessage[];
}

const AIChat = ({ initialMessages }: IProps) => {
  const [input, setInput] = useState("");

  const { messages, sendMessage, status, error } = useChat({
    messages: initialMessages,
    generateId: createIdGenerator({ prefix: "msgc", size: 16 }),
    transport: new DefaultChatTransport({
      api: "/api/chioma/chat",
      prepareSendMessagesRequest({ messages }) {
        return { body: { message: messages[messages.length - 1] } };
      },
    }),
  });

  return (
    <Container>
      <Conversation>
        <div className="p-4 space-y-8 max-w-3xl mx-auto">
          {messages.map((message, index) => {
            const isAssistant = message.role === "assistant";
            const isLastMessage = index === messages.length - 1;

            return (
              <Message key={message.id} from={message.role}>
                {message.parts.map((part, i) => {
                  switch (part.type) {
                    case "file":
                      return (
                        <Fragment key={i + message.id}>
                          <MessageAttachment data={part} />;
                        </Fragment>
                      );
                    case "text":
                      const text = message.parts.map((part) => (part.type === "text" ? part.text : null)).join("");
                      return (
                        <Fragment key={i + message.id}>
                          <Hidden display={isAssistant}>
                            <div className="flex w-full flex-col gap-0">
                              <div className="flex flex-col sm:flex-row gap-4">
                                <MessageBotAvatar />

                                <div className="group">
                                  <MessageResponse>{text}</MessageResponse>
                                  <MessageActions className={cn(isLastMessage && "opacity-100")}>
                                    <MessageAction>
                                      <CopyIcon />
                                    </MessageAction>
                                    <MessageAction>
                                      <ThumbsUpIcon />
                                    </MessageAction>
                                    <MessageAction>
                                      <ThumbsDownIcon />
                                    </MessageAction>
                                  </MessageActions>
                                </div>
                              </div>
                            </div>
                          </Hidden>

                          <Hidden display={!isAssistant}>
                            <div className="group flex w-full flex-col items-end gap-1">
                              <MessageContent>{text}</MessageContent>
                              <MessageActions className={cn(isLastMessage && "opacity-100")}>
                                <MessageAction>
                                  <CopyIcon />
                                </MessageAction>
                                <MessageAction>
                                  <ThumbsUpIcon />
                                </MessageAction>
                                <MessageAction>
                                  <ThumbsDownIcon />
                                </MessageAction>
                              </MessageActions>
                            </div>
                          </Hidden>
                        </Fragment>
                      );
                    default:
                      return null;
                  }
                })}
              </Message>
            );
          })}
        </div>
      </Conversation>

      <ConversationScrollButton />
    </Container>
  );
};

export default AIChat;
