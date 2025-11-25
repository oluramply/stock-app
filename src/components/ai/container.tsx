"use client";

import { cn } from "@/lib/utils";
import { ComponentProps } from "react";
import { StickToBottom } from "use-stick-to-bottom";

type ContainerProps = ComponentProps<typeof StickToBottom>;

const Container = ({ className, ...props }: ContainerProps) => {
  return <StickToBottom className={cn("", className)} {...props} />;
};

export default Container;
