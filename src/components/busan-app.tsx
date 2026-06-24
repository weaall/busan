"use client";

import { BottomActionBar } from "@/components/bottom-action-bar";
import { CategoryFilter } from "@/components/category-filter";
import { NaverMap } from "@/components/naver-map";
import { RestaurantCard } from "@/components/restaurant-card";
import { SearchBar } from "@/components/search-bar";
import { SectionHeader } from "@/components/section-header";
import { TripHero } from "@/components/trip-hero";
import { tripMembers } from "@/data/trip";
import { useGeolocation } from "@/hooks/use-geolocation";
import { CATEGORY_GROUPS, getCategoryGroupId } from "@/lib/categories";
import { getDistanceMeters } from "@/lib/distance";
import type { RestaurantWithLocation } from "@/lib/types";
import { List, Map, MapPin, RefreshCw, UtensilsCrossed } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

type ViewMode = "map" | "list";

function matchesSearch(restaurant: RestaurantWithLocation, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;

  const haystack = [
    restaurant.name,
    restaurant.category,
    restaurant.address,
    ...restaurant.menus,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(q);
}

export function BusanApp() {
  const { position, status, error, requestLocation } = useGeolocation();
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [mapOpen, setMapOpen] = useState(false);
  const [restaurants, setRestaurants] = useState<RestaurantWithLocation[]>([]);
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [loadingData, setLoadingData] = useState(true);
  const [apiWarning, setApiWarning] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  const fetchRestaurants = useCallback(async () => {
    setLoadingData(true);
    try {
      const params = new URLSearchParams();
      if (position) {
        params.set("lat", String(position.lat));
        params.set("lng", String(position.lng));
      }

      const response = await fetch(`/api/restaurants?${params}`);
      const data = (await response.json()) as {
        restaurants: RestaurantWithLocation[];
        hasMapKey: boolean;
      };

      setApiWarning(!data.hasMapKey);
      setRestaurants(data.restaurants);
    } catch {
      setRestaurants([]);
    } finally {
      setLoadingData(false);
    }
  }, [position]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  const restaurantsWithDistance = useMemo(() => {
    return restaurants.map((r) => ({
      ...r,
      distanceMeters:
        position != null
          ? getDistanceMeters(position.lat, position.lng, r.lat, r.lng)
          : null,
    }));
  }, [restaurants, position]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: restaurantsWithDistance.length };
    for (const r of restaurantsWithDistance) {
      const gid = getCategoryGroupId(r.category);
      counts[gid] = (counts[gid] ?? 0) + 1;
    }
    return counts;
  }, [restaurantsWithDistance]);

  const sortedRestaurants = useMemo(() => {
    const group = CATEGORY_GROUPS.find((g) => g.id === categoryId);

    const filtered = restaurantsWithDistance.filter((r) => {
      if (!matchesSearch(r, search)) return false;
      if (categoryId === "all") return true;
      if (categoryId === "other") {
        return !CATEGORY_GROUPS.some(
          (g) => g.id !== "all" && g.id !== "other" && g.match(r.category),
        );
      }
      return group?.match(r.category) ?? true;
    });

    if (position) {
      return filtered.sort(
        (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0),
      );
    }

    return filtered;
  }, [restaurantsWithDistance, position, search, categoryId]);

  const selectedRestaurant = sortedRestaurants.find((r) => r.id === selectedId);

  const handleSelect = useCallback((id: string) => {
    setSelectedId(id);
    setViewMode("list");
    requestAnimationFrame(() => {
      document.getElementById(`restaurant-${id}`)?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    });
  }, []);

  const showBottomBar = Boolean(selectedRestaurant);

  return (
    <div className={`mx-auto min-h-screen max-w-lg ${showBottomBar ? "pb-36" : "pb-8"}`}>
      <div className="px-5 pt-6">
        <TripHero />
      </div>

      <header className="sticky top-0 z-20 bg-toss-bg/95 px-5 pb-3 pt-3 backdrop-blur">
        <SearchBar value={search} onChange={setSearch} />

        <div className="mt-3 flex items-center gap-2 rounded-2xl bg-white px-3 py-2.5 ring-1 ring-black/5">
          <MapPin className="size-4 shrink-0 text-toss-muted" />
          <div className="min-w-0 flex-1 text-sm">
            {status === "loading" && (
              <p className="text-toss-subtext">위치 확인 중...</p>
            )}
            {status === "success" && position && (
              <p className="text-toss-subtext">
                가까운 순 · <span className="font-medium text-toss-text">{sortedRestaurants.length}곳</span>
              </p>
            )}
            {status === "error" && (
              <p className="text-xs text-toss-subtext">{error}</p>
            )}
            {status === "success" && !position && (
              <p className="text-toss-muted">위치 허용 시 거리순 정렬</p>
            )}
          </div>
          <button
            type="button"
            onClick={requestLocation}
            className="flex h-10 min-w-10 items-center justify-center rounded-xl bg-toss-bg text-toss-subtext active:bg-black/5"
            aria-label="위치 새로고침"
          >
            <RefreshCw className="size-4" />
          </button>
        </div>

        <div className="mt-3">
          <CategoryFilter
            value={categoryId}
            onChange={setCategoryId}
            counts={categoryCounts}
          />
        </div>

        <div className="mt-3 flex rounded-2xl bg-white p-1 ring-1 ring-black/5">
          <button
            type="button"
            onClick={() => {
              setViewMode("list");
              setMapOpen(false);
            }}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium ${
              viewMode === "list" && !mapOpen
                ? "bg-toss-text text-white"
                : "text-toss-subtext"
            }`}
          >
            <List className="size-4" />
            리스트
          </button>
          <button
            type="button"
            onClick={() => {
              setViewMode("map");
              setMapOpen(true);
            }}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-medium ${
              viewMode === "map" || mapOpen
                ? "bg-toss-text text-white"
                : "text-toss-subtext"
            }`}
          >
            <Map className="size-4" />
            지도
          </button>
        </div>
      </header>

      <main className="space-y-4 px-5 pt-4">
        {apiWarning && (
          <div className="rounded-2xl bg-white px-4 py-3 text-xs text-toss-muted ring-1 ring-black/5">
            지도 표시에 Maps API 키가 필요해요. 맛집 목록은 정상이에요.
          </div>
        )}

        {(viewMode === "map" || mapOpen) && (
          <section className="space-y-2">
            <div className="flex items-center justify-between">
              <SectionHeader title="지도" description="마커 탭 → 리스트에서 선택" />
              {viewMode === "list" && (
                <button
                  type="button"
                  onClick={() => setMapOpen(false)}
                  className="text-xs text-toss-muted underline-offset-2 hover:underline"
                >
                  접기
                </button>
              )}
            </div>
            <div className="overflow-hidden rounded-2xl ring-1 ring-black/5">
              <NaverMap
                restaurants={sortedRestaurants}
                userLat={position?.lat}
                userLng={position?.lng}
                selectedId={selectedId}
                onSelect={handleSelect}
              />
            </div>
          </section>
        )}

        <section ref={listRef} className="space-y-3">
          <SectionHeader
            title="맛집 리스트"
            description={
              position ? "가까운 순" : "위치 허용하면 거리순"
            }
            count={sortedRestaurants.length}
          />

          {loadingData ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-32 animate-pulse rounded-2xl bg-white ring-1 ring-black/5"
                />
              ))}
            </div>
          ) : sortedRestaurants.length === 0 ? (
            <div className="flex flex-col items-center rounded-2xl bg-white px-4 py-12 text-center ring-1 ring-black/5">
              <UtensilsCrossed className="mb-3 size-8 text-toss-muted" />
              <p className="font-medium text-toss-text">검색 결과가 없어요</p>
              <p className="mt-1 text-sm text-toss-muted">
                다른 카테고리나 키워드로 찾아보세요
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedRestaurants.map((restaurant) => (
                <div key={restaurant.id} id={`restaurant-${restaurant.id}`}>
                  <RestaurantCard
                    restaurant={restaurant}
                    isSelected={selectedId === restaurant.id}
                    onSelect={() => setSelectedId(restaurant.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="py-4 text-center">
          <p className="text-xs text-toss-muted">
            {tripMembers.map((m) => m.name).join(" · ")}
          </p>
        </footer>
      </main>

      {selectedRestaurant && (
        <BottomActionBar restaurant={selectedRestaurant} />
      )}
    </div>
  );
}
