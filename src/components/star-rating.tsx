import { Star } from "lucide-react";

interface StarRatingProps {
  rating?: number;
  reviewCount?: number;
  naverLink?: string;
}

export function StarRating({ rating, reviewCount, naverLink }: StarRatingProps) {
  if (!rating) {
    return (
      <a
        href={naverLink}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs text-toss-muted hover:text-toss-blue transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        <Star className="size-3.5" />
        네이버에서 별점 확인
      </a>
    );
  }

  const fullStars = Math.floor(rating);
  const hasHalf = rating - fullStars >= 0.3;

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5" aria-label={`별점 ${rating}점`}>
        {Array.from({ length: 5 }).map((_, i) => {
          const filled = i < fullStars || (i === fullStars && hasHalf);
          return (
            <Star
              key={i}
              className={`size-3.5 ${
                filled
                  ? "fill-amber-400 text-amber-400"
                  : "fill-transparent text-gray-300"
              }`}
            />
          );
        })}
      </div>
      <span className="text-sm font-semibold text-toss-text">{rating.toFixed(1)}</span>
      {reviewCount != null && (
        <span className="text-xs text-toss-muted">리뷰 {reviewCount.toLocaleString()}</span>
      )}
    </div>
  );
}
