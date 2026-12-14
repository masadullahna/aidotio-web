import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins class names and resolves Tailwind conflicts, so the last one wins (e.g. a `className` passed to a component). */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
