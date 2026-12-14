import type { ComponentProps } from "react";
import { cn } from "../../lib/utils";

/** A text field with the shared look; extra `className` overrides it (e.g. `pr-11`). */
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      className={cn(
        "w-full px-3.5 py-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-700 text-sm text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition",
        className,
      )}
      {...props}
    />
  );
}
