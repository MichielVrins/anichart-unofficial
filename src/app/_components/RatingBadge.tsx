import { Star } from "lucide-react";

export function RatingBadge({ score }: { score: number }) {
  if (!score) return null;
  const scaledRating = (score / 10).toFixed(1);
  return (
    <span className="absolute left-2 top-2 flex items-center gap-1 rounded bg-black/75 px-1.5 py-1 text-xs font-semibold tabular-nums text-white">
      <Star className="h-3 w-3 fill-current text-amber-300" aria-hidden />
      <span className="sr-only">Rating </span>
      {scaledRating}
    </span>
  );
}
