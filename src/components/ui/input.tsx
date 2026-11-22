import * as React from "react";
import { cn } from "@/lib/utils";

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, type, ...props }, ref) => (
  <input
    type={type}
    className={cn(
      "flex h-12 w-full rounded-xl border border-line bg-surface px-4 py-2 text-base text-ink placeholder:text-muted outline-none transition focus:border-moss-500 focus:ring-2 focus:ring-moss-200",
      className
    )}
    ref={ref}
    {...props}
  />
));
Input.displayName = "Input";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    className={cn(
      "flex min-h-[96px] w-full rounded-xl border border-line bg-surface px-4 py-3 text-base text-ink placeholder:text-muted outline-none transition focus:border-moss-500 focus:ring-2 focus:ring-moss-200",
      className
    )}
    ref={ref}
    {...props}
  />
));
Textarea.displayName = "Textarea";
