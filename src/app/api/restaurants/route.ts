import { restaurants } from "@/data/restaurants";
import { buildNaverMapSearchUrl } from "@/lib/naver";
import type { RestaurantWithLocation } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const userLat = request.nextUrl.searchParams.get("lat");
  const userLng = request.nextUrl.searchParams.get("lng");

  const enriched: RestaurantWithLocation[] = restaurants.map((r) => ({
    ...r,
    distanceMeters: null,
    naverLink: r.naverLink ?? r.naverMapUrl ?? buildNaverMapSearchUrl(r.name),
    naverRating: r.rating,
    naverReviewCount: r.reviewCount,
  }));

  return NextResponse.json({
    restaurants: enriched,
    userLocation:
      userLat && userLng
        ? { lat: Number(userLat), lng: Number(userLng) }
        : null,
    hasMapKey: Boolean(process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID),
    hasSearchKey: Boolean(process.env.NAVER_SEARCH_CLIENT_ID),
  });
}
