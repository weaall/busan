"use client";

import { formatDistance } from "@/lib/distance";
import type { RestaurantWithLocation } from "@/lib/types";
import { MapPin } from "lucide-react";

interface BottomActionBarProps {
  restaurant: RestaurantWithLocation;
}

export function BottomActionBar({ restaurant }: BottomActionBarProps) {
  const link = restaurant.naverLink ?? restaurant.naverMapUrl;
  if (!link) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-black/5 bg-white/95 backdrop-blur">
      <div className="mx-auto max-w-lg px-4 pb-safe pt-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold text-toss-text">
            {restaurant.name}
          </p>
          {restaurant.distanceMeters != null && (
            <span className="shrink-0 text-sm font-medium text-toss-subtext">
              {formatDistance(restaurant.distanceMeters)}
            </span>
          )}
        </div>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-12 items-center justify-center gap-2 rounded-2xl bg-toss-blue text-sm font-semibold text-white active:opacity-90"
        >
          <MapPin className="size-4" />
          네이버 지도에서 보기
        </a>
      </div>
    </div>
  );
}
