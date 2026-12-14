import { useEffect, useState, type FC } from "react";
import { Card } from "./ui/card";

/** Shimmering placeholder block; size and shape come from `className`, e.g. "h-4 w-1/2". */
export const Skeleton: FC<{ className?: string }> = ({ className = "" }) => (
  <div aria-hidden="true" className={`skeleton ${className}`} />
);

/** Placeholder for a card with a title and one line of detail. */
export const CardSkeleton: FC = () => (
  <Card className="p-5 space-y-3" aria-hidden="true">
    <Skeleton className="h-5 w-2/3" />
    <Skeleton className="h-3 w-1/3" />
  </Card>
);

/** Placeholder lines for a list inside a panel. */
export const LinesSkeleton: FC<{ rows?: number }> = ({ rows = 3 }) => (
  <div role="status" aria-label="Loading" className="space-y-3">
    {Array.from({ length: rows }, (_, i) => (
      <Skeleton key={i} className="h-5 w-full" />
    ))}
  </div>
);

/** Shows a note if loading drags on, which usually means the server or database is waking up. */
export const WakeHint: FC<{ delayMs?: number }> = ({ delayMs = 4000 }) => {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), delayMs);
    return () => clearTimeout(timer);
  }, [delayMs]);
  if (!slow) return null;
  return (
    <p role="status" className="text-xs text-center text-gray-500 dark:text-gray-400">
      The server is waking up, this can take a few seconds...
    </p>
  );
};

/** Full-page placeholder for the private pages: a title and a grid of cards. */
export const PageSkeleton: FC = () => (
  <div role="status" aria-label="Loading" className="py-10 space-y-6">
    <Skeleton className="h-8 w-40" />
    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
      <CardSkeleton />
      <CardSkeleton />
      <CardSkeleton />
    </div>
    <WakeHint />
  </div>
);

/** Placeholder for a centred form card (sign-in, sign-up, new project). */
export const FormSkeleton: FC = () => (
  <div role="status" aria-label="Loading" className="flex justify-center py-16">
    <Card className="w-full max-w-md p-8 space-y-4">
      <Skeleton className="h-6 w-1/2" />
      <Skeleton className="h-3 w-2/3" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <WakeHint />
    </Card>
  </div>
);

/** Placeholder for the chat screen while the session is restored. */
export const ChatSkeleton: FC = () => (
  <div role="status" aria-label="Loading" className="mx-auto max-w-3xl p-6 space-y-4">
    <Skeleton className="h-5 w-1/3" />
    <Skeleton className="h-16 w-full" />
    <Skeleton className="h-16 w-4/5" />
    <Skeleton className="h-12 w-full" />
    <WakeHint />
  </div>
);
