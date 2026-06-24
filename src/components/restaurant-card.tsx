"use client";

import { StarRating } from "@/components/star-rating";
import { formatDistance } from "@/lib/distance";
import type { RestaurantWithLocation } from "@/lib/types";
import { ChevronRight, MapPin } from "lucide-react";

interface RestaurantCardProps {
  restaurant: RestaurantWithLocation;
  isSelected?: boolean;
  onSelect: () => void;
}

export function RestaurantCard({
  restaurant,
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
      className={`w-full rounded-2xl bg-white p-4 text-left transition-colors ${
        isSelected
          ? "ring-2 ring-toss-blue"
          : "ring-1 ring-black/5 hover:ring-black/10"
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex items-start justify-between gap-3">
            <span className="text-xs font-medium text-toss-muted">
              {restaurant.category}
            </span>
            {restaurant.distanceMeters != null ? (
              <span className="shrink-0 text-sm font-semibold text-toss-text">
                {formatDistance(restaurant.distanceMeters)}
              </span>
            ) : (
              <span className="shrink-0 text-xs text-toss-muted">거리 미확인</span>
            )}
          </div>

          <h3 className="text-lg font-bold text-toss-text">{restaurant.name}</h3>

          <p className="mt-1 line-clamp-2 text-sm text-toss-muted">
            {restaurant.address}
          </p>

          <p className="mt-2 text-sm text-toss-subtext">
            {restaurant.menus.join(" · ")}
          </p>

          <div className="mt-3 border-t border-black/5 pt-3">
            <StarRating
              rating={displayRating}
              reviewCount={displayReviewCount}
              naverLink={restaurant.naverLink ?? restaurant.naverMapUrl}
            />
          </div>
        </div>

        <ChevronRight className="mt-1 size-5 shrink-0 text-toss-muted" />
      </div>
    </button>
  );
}
