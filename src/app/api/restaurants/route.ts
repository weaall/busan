import { restaurants } from "@/data/restaurants";
import {
  buildNaverMapSearchUrl,
  buildNaverPlaceUrl,
  naverCoordToLatLng,
  stripHtmlTags,
} from "@/lib/naver";
import type { RestaurantWithLocation } from "@/lib/types";
import { NextRequest, NextResponse } from "next/server";

interface NaverLocalItem {
  title: string;
  link: string;
  mapx: string;
  mapy: string;
}

interface NaverLocalResponse {
  items?: NaverLocalItem[];
}

async function geocodeAddress(address: string) {
  const clientId = process.env.NAVER_MAP_CLIENT_ID;
  const clientSecret = process.env.NAVER_MAP_CLIENT_SECRET;

  if (!clientId || !clientSecret) return null;

  const url = new URL("https://naveropenapi.apigw.ntruss.com/map-geocode/v2/geocode");
  url.searchParams.set("query", address);

  const response = await fetch(url, {
    headers: {
      "X-NCP-APIGW-API-KEY-ID": clientId,
      "X-NCP-APIGW-API-KEY": clientSecret,
    },
    next: { revalidate: 60 * 60 * 24 },
  });

  if (!response.ok) return null;

  const data = (await response.json()) as {
    addresses?: Array<{ x: string; y: string }>;
  };

  const first = data.addresses?.[0];
  if (!first) return null;

  return {
    lat: Number(first.y),
    lng: Number(first.x),
  };
}

async function searchNaverLocal(query: string) {
  const clientId = process.env.NAVER_SEARCH_CLIENT_ID;
  const clientSecret = process.env.NAVER_SEARCH_CLIENT_SECRET;

  if (!clientId || !clientSecret) return null;

  const url = new URL("https://openapi.naver.com/v1/search/local.json");
  url.searchParams.set("query", query);
  url.searchParams.set("display", "1");

  const response = await fetch(url, {
    headers: {
      "X-Naver-Client-Id": clientId,
      "X-Naver-Client-Secret": clientSecret,
    },
    next: { revalidate: 60 * 60 },
  });

  if (!response.ok) return null;

  const data = (await response.json()) as NaverLocalResponse;
  const item = data.items?.[0];
  if (!item) return null;

  const coords = naverCoordToLatLng(item.mapx, item.mapy);

  return {
    ...coords,
    naverLink: item.link,
    title: stripHtmlTags(item.title),
  };
}

async function enrichRestaurant(
  restaurant: (typeof restaurants)[number],
): Promise<RestaurantWithLocation> {
  const query = restaurant.naverQuery ?? `${restaurant.name} ${restaurant.address}`;

  const [geocoded, local] = await Promise.all([
    geocodeAddress(restaurant.address),
    searchNaverLocal(query),
  ]);

  const lat = geocoded?.lat ?? local?.lat ?? 35.1365;
  const lng = geocoded?.lng ?? local?.lng ?? 129.1032;

  const naverLink = restaurant.naverPlaceId
    ? buildNaverPlaceUrl(restaurant.naverPlaceId)
    : (local?.naverLink ?? buildNaverMapSearchUrl(restaurant.name));

  return {
    ...restaurant,
    lat,
    lng,
    distanceMeters: null,
    naverLink,
    naverRating: restaurant.rating,
    naverReviewCount: restaurant.reviewCount,
  };
}

export async function GET(request: NextRequest) {
  const userLat = request.nextUrl.searchParams.get("lat");
  const userLng = request.nextUrl.searchParams.get("lng");

  const enriched = await Promise.all(restaurants.map(enrichRestaurant));

  return NextResponse.json({
    restaurants: enriched,
    userLocation:
      userLat && userLng
        ? { lat: Number(userLat), lng: Number(userLng) }
        : null,
    hasNaverKeys: Boolean(
      process.env.NAVER_MAP_CLIENT_ID &&
        process.env.NAVER_SEARCH_CLIENT_ID,
    ),
  });
}
