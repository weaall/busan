"use client";

import { NaverMap } from "@/components/naver-map";
import { RestaurantCard } from "@/components/restaurant-card";
import { SearchBar } from "@/components/search-bar";
import { SectionHeader } from "@/components/section-header";
import { TripHero } from "@/components/trip-hero";
import { Button } from "@/components/ui/button";
import { tripMembers } from "@/data/trip";
import { useGeolocation } from "@/hooks/use-geolocation";
import { getDistanceMeters } from "@/lib/distance";
import type { RestaurantWithLocation } from "@/lib/types";
import { MapPin, RefreshCw, UtensilsCrossed } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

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
  const [restaurants, setRestaurants] = useState<RestaurantWithLocation[]>([]);
  const [selectedId, setSelectedId] = useState<string | undefined>();
  const [loadingData, setLoadingData] = useState(true);
  const [apiWarning, setApiWarning] = useState(false);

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
        hasNaverKeys: boolean;
      };

      setApiWarning(!data.hasNaverKeys);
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

  const sortedRestaurants = useMemo(() => {
    const withDistance = restaurants.map((r) => ({
      ...r,
      distanceMeters:
        position != null
          ? getDistanceMeters(position.lat, position.lng, r.lat, r.lng)
          : null,
    }));

    const filtered = withDistance.filter((r) => matchesSearch(r, search));

    if (position) {
      return filtered.sort(
        (a, b) => (a.distanceMeters ?? 0) - (b.distanceMeters ?? 0),
      );
    }

    return filtered;
  }, [restaurants, position, search]);

  const selectedRestaurant = sortedRestaurants.find((r) => r.id === selectedId);

  return (
    <div className="mx-auto min-h-screen max-w-lg pb-12">
      <div className="bg-toss-bg px-5 pt-6">
        <TripHero />

        <div className="mt-5">
          <SearchBar value={search} onChange={setSearch} />
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-black/5">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <div className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-toss-blue/10">
              <MapPin className="size-4 text-toss-blue" />
            </div>
            <div className="min-w-0">
              {status === "loading" && (
                <p className="text-toss-subtext">위치 확인 중...</p>
              )}
              {status === "success" && position && (
                <>
                  <p className="font-medium text-toss-text">내 위치 기준</p>
                  <p className="truncate text-xs text-toss-muted">
                    가까운 순 · {sortedRestaurants.length}곳
                  </p>
                </>
              )}
              {status === "error" && (
                <p className="text-xs text-amber-700">{error}</p>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={requestLocation}
            className="shrink-0 rounded-xl text-toss-blue hover:bg-toss-blue/10 hover:text-toss-blue"
          >
            <RefreshCw className="size-4" />
          </Button>
        </div>
      </div>

      <main className="mt-5 space-y-6 px-5">
        {apiWarning && (
          <div className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800 ring-1 ring-amber-200">
            네이버 API 키가 없어 기본 좌표로 표시돼요. `.env.local` 설정을
            확인해 주세요.
          </div>
        )}

        <section className="space-y-3">
          <SectionHeader title="지도" description="탭하면 아래 맛집이 선택돼요" />
          <div className="overflow-hidden rounded-3xl shadow-sm ring-1 ring-black/5">
            <NaverMap
              restaurants={sortedRestaurants}
              userLat={position?.lat}
              userLng={position?.lng}
              selectedId={selectedId}
              onSelect={setSelectedId}
            />
          </div>
        </section>

        {selectedRestaurant?.naverLink && (
          <a
            href={selectedRestaurant.naverLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded-2xl bg-toss-blue py-4 text-sm font-semibold text-white shadow-md shadow-toss-blue/25 transition active:scale-[0.98] hover:bg-[#1B64DA]"
          >
            <MapPin className="size-4" />
            {selectedRestaurant.name} · 네이버 지도에서 보기
          </a>
        )}

        <section className="space-y-3">
          <SectionHeader
            title="맛집 리스트"
            description={
              position
                ? "가까운 순으로 정렬됐어요"
                : "위치 허용하면 거리순으로 볼 수 있어요"
            }
            count={sortedRestaurants.length}
          />

          {loadingData ? (
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-40 animate-pulse rounded-3xl bg-white ring-1 ring-black/5"
                />
              ))}
            </div>
          ) : sortedRestaurants.length === 0 ? (
            <div className="flex flex-col items-center rounded-3xl bg-white px-4 py-12 text-center ring-1 ring-black/5">
              <div className="mb-3 flex size-14 items-center justify-center rounded-2xl bg-toss-bg">
                <UtensilsCrossed className="size-6 text-toss-muted" />
              </div>
              <p className="font-medium text-toss-text">검색 결과가 없어요</p>
              <p className="mt-1 text-sm text-toss-muted">
                다른 키워드로 찾아보세요
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedRestaurants.map((restaurant, index) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  rank={position ? index + 1 : undefined}
                  isSelected={selectedId === restaurant.id}
                  onSelect={() => setSelectedId(restaurant.id)}
                />
              ))}
            </div>
          )}
        </section>

        <footer className="rounded-3xl bg-white px-5 py-5 text-center ring-1 ring-black/5">
          <p className="text-xs font-medium text-toss-muted">BUSAN TRIP</p>
          <p className="mt-2 text-sm text-toss-subtext">
            {tripMembers.map((m) => m.name).join(" · ")}
          </p>
          <p className="mt-1 text-xs text-toss-muted">맛있게 놀자 🍜</p>
        </footer>
      </main>
    </div>
  );
}
