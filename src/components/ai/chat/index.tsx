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

import {
  PromptInput,
  PromptInputBody,
  PromptInputTools,
  PromptInputButton,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputMessage,
  PromptInputTextarea,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputAttachmentButton,
} from "../input";
import { cn } from "@/lib/utils";
import Container from "../container";
import { useChat } from "@ai-sdk/react";
import Hidden from "@/components/hidden";
import { Fragment, useState } from "react";
import { Shimmer } from "@/components/ui/shimmer";
import { createIdGenerator, DefaultChatTransport, UIMessage } from "ai";
import { Conversation, ConversationScrollButton } from "../conversation";
import { CopyIcon, MicIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";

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

  const isStreaming = status === "streaming";
  const isSubmitted = status === "submitted";
  const lastMessage = messages[messages.length - 1];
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
        <div className="w-full p-4 pb-12 space-y-8 max-w-3xl mx-auto">
          {messages.map((message, index) => {
            const isAssistant = message.role === "assistant";
            const isLastMessage = index === messages.length - 1;
            const text = message.parts.map((part) => (part.type === "text" ? part.text : null)).join("");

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
                      return (
                        <Fragment key={i + message.id}>
                          <Hidden display={isAssistant}>
                            <div className="flex w-full flex-col gap-0">
                              <div className="flex flex-col sm:flex-row gap-4">
                                <MessageBotAvatar />

                                <div className="group">
                                  <Hidden display={!!text}>
                                    <MessageResponse>{text}</MessageResponse>
                                  </Hidden>
                                  <Hidden display={!text}>
                                    <Shimmer>Thinking</Shimmer>
                                  </Hidden>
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

          <Hidden display={isLoading || isSubmitted}>
            <Shimmer>Thinking...</Shimmer>
          </Hidden>
        </div>
      </Conversation>

      <ConversationScrollButton />

      <div className="absolute bottom-0 left-0 right-0 w-full bg-background">
        <div className="pb-4 px-4 max-w-3xl mx-auto">
          <PromptInput globalDrop multiple onSubmit={handleSubmit}>
            <PromptInputAttachments>
              {(attachment) => <PromptInputAttachment data={attachment} />}
            </PromptInputAttachments>

            <PromptInputBody>
              <PromptInputTextarea onChange={(event) => setInput(event.target.value)} value={input} />
            </PromptInputBody>

            <PromptInputFooter>
              <PromptInputTools>
                <PromptInputAttachmentButton />
                <PromptInputButton disabled>
                  <MicIcon size={16} />
                  <span className="sr-only">Microphone</span>
                </PromptInputButton>
              </PromptInputTools>
              <PromptInputSubmit disabled={!(input.trim() || status) || status === "streaming"} status={status} />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </div>
    </Container>
  );
};

export default AIChat;
