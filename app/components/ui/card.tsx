import type { ComponentProps } from "react";
import { cn } from "../../lib/utils";

/** Look of every card; use it directly on a link (`className={cn(cardStyles, "p-4")}`) or through `Card`. */
export const cardStyles = "rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 shadow-xs";

/** A bordered panel. Padding and layout come from `className`. */
export function Card({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn(cardStyles, className)} {...props} />;
}

/** Title row of a card: title on the left, actions on the right. */
export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("flex flex-wrap items-center justify-between gap-2 mb-4", className)} {...props} />;
}

/** Heading inside a `CardHeader`. */
export function CardTitle({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("flex items-center gap-2 font-semibold", className)} {...props} />;
}
