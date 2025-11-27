import {
  Message,
  MessageAction,
  MessageActions,
  MessageContent,
  MessageResponse,
  MessageBotAvatar,
  MessageAttachment,
} from "../message";
import { Fragment } from "react";
import { UIMessage } from "ai";
import { cn } from "@/lib/utils";
import Hidden from "@/components/hidden";
import { Shimmer } from "@/components/ui/shimmer";
import { CopyIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react";

interface ChatThreadProps {
  isLoading: boolean;
  isSubmitted: boolean;
  messages: UIMessage[];
}

const ChatThread = ({ messages, isLoading, isSubmitted }: ChatThreadProps) => {
  const getMessageText = (parts: UIMessage["parts"]) =>
    parts.map((part) => (part.type === "text" ? part.text : null)).join("");

  return (
    <div className="w-full p-4 pb-12 space-y-8 max-w-3xl mx-auto">
      {messages.map((message, index) => {
        const text = getMessageText(message.parts);
        const isAssistant = message.role === "assistant";
        const isLastMessage = index === messages.length - 1;

        return (
          <Message key={message.id} from={message.role}>
            {message.parts.map((part, partIndex) => {
              switch (part.type) {
                case "file":
                  return (
                    <Fragment key={partIndex + message.id}>
                      <MessageAttachment data={part} />
                    </Fragment>
                  );
                case "text":
                  return (
                    <Fragment key={partIndex + message.id}>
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
  );
};

export default ChatThread;
