"use client";

import Hidden from "./hidden";
import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "./ui/badge";

type CloseableBadgeProps = {
  className?: string;
  onClose?: () => void;
  children: React.ReactNode;
  variant?: "default" | "secondary" | "destructive" | "outline";
};

export const CloseableBadge = ({ children, onClose, className, variant = "secondary" }: CloseableBadgeProps) => {
  const handleClose = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    onClose?.();
  };

  return (
    <Badge
      variant={variant}
      className={cn("gap-1.5 px-2 py-1.5 rounded-md text-sm border border-input justify-start", className)}
    >
      <span>{children}</span>
      <Hidden display={!!onClose}>
        <button
          type="button"
          onClick={handleClose}
          className="ml-0.5 rounded-sm hover:bg-secondary-foreground/20 p-0.5 transition-colors"
          onMouseDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          <X className="size-3" />
        </button>
      </Hidden>
    </Badge>
  );
};
