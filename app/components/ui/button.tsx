import type { ComponentProps } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";

/** Look of every button. Use it on its own for links (`<Link className={buttonVariants()}>`) or through `Button`. */
export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2.5 whitespace-nowrap rounded-full transition disabled:opacity-50 cursor-pointer",
  {
    variants: {
      variant: {
        primary: "border border-transparent bg-indigo-600 hover:bg-indigo-700 text-white font-semibold shadow-sm",
        secondary:
          "border border-gray-300 dark:border-gray-700 font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800",
        ghost: "text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800",
      },
      // Fixed heights, so buttons side by side always match. Each one grows a step at the `md` breakpoint.
      size: {
        sm: "h-9 px-3 text-sm md:h-10 md:px-4", // header and toolbars
        md: "h-11 px-5 text-sm md:h-13 md:px-7 md:text-base", // main actions on a page
        icon: "size-9 md:size-10", // square, icon only
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

/** A `<button>` with the shared look; pass `variant`, `size` and any extra `className`. */
export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button type={type} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
