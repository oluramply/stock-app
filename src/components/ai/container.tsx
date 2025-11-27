"use client";

import { cn } from "@/lib/utils";
import { ComponentProps } from "react";
import { StickToBottom } from "use-stick-to-bottom";

type ContainerProps = ComponentProps<typeof StickToBottom>;

const Container = ({ className, ...props }: ContainerProps) => {
  return (
    <StickToBottom
      role="log"
      resize="smooth"
      initial="instant"
      className={cn("relative h-[calc(100svh-64px)] w-full overflow-hidden", className)}
      {...props}
    />
  );
};

export default Container;
