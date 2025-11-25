"use client";

import Hidden from "../hidden";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import { Streamdown } from "streamdown";
import { FileUIPart, UIMessage } from "ai";
import { BotIcon, FileIcon, XIcon } from "lucide-react";
import { ComponentProps, Fragment, HTMLAttributes, memo } from "react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";

//
export type MessageBotAvatarProps = HTMLAttributes<HTMLDivElement> & {
  icon?: React.ReactNode;
};

export const MessageBotAvatar = ({
  className,
  icon = <BotIcon className="size-5" />,
  ...props
}: MessageBotAvatarProps) => (
  <div
    {...props}
    className={cn(
      "mt-1.5 bg-sidebar-primary aspect-square size-8 flex items-center justify-center rounded-md shrink-0",
      className
    )}
  >
    {icon}
  </div>
);

//
export type MessageProps = HTMLAttributes<HTMLDivElement> & {
  from: UIMessage["role"];
};

export const Message = ({ className, from, ...props }: MessageProps) => (
  <div className={cn("flex flex-col gap-3", from === "user" ? "items-end" : "items-start")} {...props} />
);

//
export type MessageContentProps = HTMLAttributes<HTMLDivElement>;

export const MessageContent = ({ children, className, ...props }: MessageContentProps) => (
  <div
    className={cn(
      "bg-secondary rounded-md px-3 py-1.5 text-primary prose dark:prose-invert break-words whitespace-normal max-w-[85%]",
      className
    )}
    {...props}
  >
    {children}
  </div>
);

//
export type MessageResponseProps = ComponentProps<typeof Streamdown>;

export const MessageResponse = memo(
  ({ className, ...props }: MessageResponseProps) => (
    <Streamdown
      mode="static"
      shikiTheme={["andromeeda", "andromeeda"]}
      className={cn("prose dark:prose-invert", className)}
      {...props}
    />
  ),
  (prev, next) => prev.children === next.children
);

MessageResponse.displayName = "MessageResponse";

//
export type MessageActionsProps = ComponentProps<"div">;

export const MessageActions = ({ className, children, ...props }: MessageActionsProps) => (
  <div
    className={cn(
      "flex gap-2 items-center text-muted-foreground transition-opacity duration-200 opacity-0 group-hover:opacity-100",
      className
    )}
    {...props}
  >
    {children}
  </div>
);

//
export type MessageActionProps = ComponentProps<typeof Button> & {
  tooltip?: string;
  label?: string;
};

export const MessageAction = ({
  label,
  tooltip,
  children,
  size = "icon-sm",
  variant = "ghost",
  ...props
}: MessageActionProps) => {
  const button = (
    <Button size={size} type="button" variant={variant} {...props}>
      {children}
      <span className="sr-only">{label || tooltip}</span>
    </Button>
  );

  if (tooltip) {
    return (
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>{button}</TooltipTrigger>
          <TooltipContent>{tooltip}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
    );
  }

  return button;
};

//
export type MessageAttachmentProps = HTMLAttributes<HTMLDivElement> & {
  data: FileUIPart;
  className?: string;
  onRemove?: () => void;
};

export function MessageAttachment({ data, className, onRemove, ...props }: MessageAttachmentProps) {
  const filename = data.filename || "";
  const mediaType = data.mediaType?.startsWith("image/") && data.url ? "image" : "file";

  const isImage = mediaType === "image";
  const attachmentLabel = filename || (isImage ? "Image" : "Attachment");

  return (
    <div className={cn("", className)} {...props}>
      <Hidden display={isImage}>
        <Fragment>
          <img
            width={100}
            height={100}
            src={data.url}
            alt={filename || "attachment"}
            className="size-full object-cover"
          />
          <Hidden display={!!onRemove}>
            <Button
              className=""
              aria-label="Remove attachment"
              onClick={(e) => {
                e.stopPropagation();
                onRemove?.();
              }}
              type="button"
              variant="ghost"
            >
              <XIcon />
              <span className="sr-only">Remove</span>
            </Button>
          </Hidden>
        </Fragment>
      </Hidden>

      <Hidden display={!isImage}>
        <Fragment>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="">
                <FileIcon className="size-4" />
              </div>
            </TooltipTrigger>
            <TooltipContent>
              <p>{attachmentLabel}</p>
            </TooltipContent>
          </Tooltip>
          <Hidden display={!!onRemove}>
            <Button
              className=""
              aria-label="Remove attachment"
              onClick={(e) => {
                e.stopPropagation();
                onRemove?.();
              }}
              type="button"
              variant="ghost"
            >
              <XIcon />
              <span className="sr-only">Remove</span>
            </Button>
          </Hidden>
        </Fragment>
      </Hidden>
    </div>
  );
}
