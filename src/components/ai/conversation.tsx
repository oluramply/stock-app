"use client";

import Hidden from "../hidden";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { ComponentProps } from "react";
import { ChevronDown } from "lucide-react";
import { StickToBottom, useStickToBottomContext } from "use-stick-to-bottom";

//
export type ConversationProps = ComponentProps<typeof StickToBottom.Content>;

export const Conversation = ({ className, ...props }: ConversationProps) => (
  <StickToBottom.Content className={cn("flex flex-col w-full pt-12 pb-40", className)} {...props} />
);

//
export type ConversationEmptyStateProps = ComponentProps<"div"> & {
  title?: string;
  description?: string;
  icon?: React.ReactNode;
};

export const ConversationEmptyState = ({
  icon,
  children,
  className,
  title = "No messages yet",
  description = "Start a conversation to see messages here",
  ...props
}: ConversationEmptyStateProps) => (
  <div className={cn("", className)} {...props}>
    <Hidden display={!!children}>{children}</Hidden>

    <Hidden display={!children}>
      <Hidden display={!!icon}>
        <div className="text-muted-foreground">{icon}</div>
      </Hidden>

      <div className="space-y-1">
        <h3 className="font-medium text-sm">{title}</h3>
        <Hidden display={!!description}>
          <p className="text-muted-foreground text-sm">{description}</p>
        </Hidden>
      </div>
    </Hidden>
  </div>
);

//
export type ConversationScrollButtonProps = ComponentProps<typeof Button>;

export const ConversationScrollButton = ({
  size,
  className,
  variant = "outline",
  ...props
}: ConversationScrollButtonProps) => {
  const { isAtBottom, scrollToBottom } = useStickToBottomContext();

  return (
    <div className="absolute bottom-40 left-1/2 z-20 flex w-full max-w-3xl -translate-x-1/2 justify-center px-8">
      <Button
        size={size}
        variant={variant}
        className={cn(
          "h-10 w-10 rounded-full transition-all duration-150 ease-out shadow-sm !bg-input",
          !isAtBottom ? "translate-y-0 scale-100 opacity-100" : "pointer-events-none translate-y-4 scale-95 opacity-0",
          className
        )}
        onClick={() => scrollToBottom()}
        {...props}
      >
        <ChevronDown className="h-5 w-5" />
      </Button>
    </div>
  );
};
