"use client";

import { StarRating } from "@/components/star-rating";
import { Badge } from "@/components/ui/badge";
import { formatDistance } from "@/lib/distance";
import type { RestaurantWithLocation } from "@/lib/types";
import { ChevronRight, MapPin, Navigation } from "lucide-react";

interface RestaurantCardProps {
  restaurant: RestaurantWithLocation;
  rank?: number;
  isSelected?: boolean;
  onSelect: () => void;
}

function RankBadge({ rank }: { rank: number }) {
  const isTop = rank <= 3;
  const labels = ["", "1", "2", "3"];

  return (
    <div
      className={`flex size-7 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
        isTop
          ? "bg-toss-blue text-white shadow-sm shadow-toss-blue/30"
          : "bg-toss-bg text-toss-muted"
      }`}
    >
      {isTop ? labels[rank] : rank}
    </div>
  );
}

export function RestaurantCard({
  restaurant,
  rank,
  isSelected,
  onSelect,
}: RestaurantCardProps) {
  const displayRating = restaurant.naverRating ?? restaurant.rating;
  const displayReviewCount =
    restaurant.naverReviewCount ?? restaurant.reviewCount;

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group w-full rounded-3xl bg-white p-4 text-left transition-all ${
        isSelected
          ? "shadow-md ring-2 ring-toss-blue"
          : "shadow-sm ring-1 ring-black/5 hover:shadow-md hover:ring-black/10"
      }`}
    >
      <div className="flex items-start gap-3">
        {rank != null && <RankBadge rank={rank} />}

        <div className="min-w-0 flex-1">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <Badge className="rounded-lg border-0 bg-toss-blue/10 font-semibold text-toss-blue hover:bg-toss-blue/10">
              {restaurant.category}
            </Badge>
            {restaurant.distanceMeters != null && (
              <span className="inline-flex items-center gap-1 rounded-lg bg-toss-bg px-2 py-0.5 text-xs font-semibold text-toss-subtext">
                <Navigation className="size-3 text-toss-blue" />
                {formatDistance(restaurant.distanceMeters)}
              </span>
            )}
          </div>

          <h3 className="text-lg font-bold text-toss-text group-hover:text-toss-blue transition-colors">
            {restaurant.name}
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-toss-muted">
            <MapPin className="mr-1 inline size-3.5 -translate-y-px text-toss-blue/60" />
            {restaurant.address}
          </p>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {restaurant.menus.map((menu) => (
              <span
                key={menu}
                className="rounded-lg bg-toss-bg px-2 py-1 text-xs font-medium text-toss-subtext"
              >
                {menu}
              </span>
            ))}
          </div>

          <div className="mt-3 border-t border-toss-bg pt-3">
            <StarRating
              rating={displayRating}
              reviewCount={displayReviewCount}
              naverLink={restaurant.naverLink}
            />
          </div>
        </div>

        <ChevronRight
          className={`mt-1 size-5 shrink-0 transition-transform ${
            isSelected
              ? "translate-x-0.5 text-toss-blue"
              : "text-toss-muted group-hover:translate-x-0.5"
          }`}
        />
      </div>
    </button>
  );
}
