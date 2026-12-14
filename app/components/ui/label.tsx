import type { ComponentProps } from "react";
import { cn } from "../../lib/utils";

/** Small bold caption above a form field. */
export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      className={cn("block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5", className)}
      {...props}
    />
  );
}
