"use client";

import type { RestaurantWithLocation } from "@/lib/types";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

interface NaverMapProps {
  restaurants: RestaurantWithLocation[];
  userLat?: number;
  userLng?: number;
  selectedId?: string;
  onSelect?: (id: string) => void;
}

export function NaverMap({
  restaurants,
  userLat,
  userLng,
  selectedId,
  onSelect,
}: NaverMapProps) {
  const [mapReady, setMapReady] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<naver.maps.Map | null>(null);
  const markersRef = useRef<naver.maps.Marker[]>([]);
  const clientId = process.env.NEXT_PUBLIC_NAVER_MAP_CLIENT_ID;

  useEffect(() => {
    const onLoad = () => setMapReady(true);
    window.addEventListener("naver-maps-loaded", onLoad);
    if (window.naver?.maps) setMapReady(true);
    return () => window.removeEventListener("naver-maps-loaded", onLoad);
  }, []);

  useEffect(() => {
    if (!mapReady || !mapRef.current || !window.naver?.maps || !clientId) return;

    const center =
      userLat && userLng
        ? new window.naver.maps.LatLng(userLat, userLng)
        : restaurants.length > 0
          ? new window.naver.maps.LatLng(restaurants[0].lat, restaurants[0].lng)
          : new window.naver.maps.LatLng(35.1365, 129.1032);

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = new window.naver.maps.Map(mapRef.current, {
        center,
        zoom: 15,
        zoomControl: true,
        zoomControlOptions: {
          position: window.naver.maps.Position.TOP_RIGHT,
        },
      });
    } else {
      mapInstanceRef.current.setCenter(center);
    }

    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];

    if (userLat && userLng) {
      const userMarker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(userLat, userLng),
        map: mapInstanceRef.current,
        title: "내 위치",
        icon: {
          content:
            '<div style="width:16px;height:16px;background:#3182F6;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(49,130,246,.45)"></div>',
          anchor: new window.naver.maps.Point(8, 8),
        },
      });
      markersRef.current.push(userMarker);
    }

    restaurants.forEach((restaurant, index) => {
      const isSelected = restaurant.id === selectedId;
      const marker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(restaurant.lat, restaurant.lng),
        map: mapInstanceRef.current!,
        title: restaurant.name,
        icon: {
          content: `<div style="display:flex;align-items:center;justify-content:center;width:${isSelected ? 32 : 28}px;height:${isSelected ? 32 : 28}px;background:${isSelected ? "#1B64DA" : "#3182F6"};color:white;border:2px solid white;border-radius:10px;font-size:11px;font-weight:700;box-shadow:0 2px 8px rgba(0,0,0,.2)">${index + 1}</div>`,
          anchor: new window.naver.maps.Point(isSelected ? 16 : 14, isSelected ? 16 : 14),
        },
      });

      window.naver.maps.Event.addListener(marker, "click", () => {
        onSelect?.(restaurant.id);
      });

      markersRef.current.push(marker);
    });

    const selected = restaurants.find((r) => r.id === selectedId);
    if (selected && mapInstanceRef.current) {
      mapInstanceRef.current.panTo(
        new window.naver.maps.LatLng(selected.lat, selected.lng),
      );
    }
  }, [mapReady, restaurants, userLat, userLng, selectedId, onSelect, clientId]);

  if (!clientId) {
    return (
      <div className="flex h-64 flex-col items-center justify-center gap-2 bg-gradient-to-b from-[#E8F3FF] to-white text-sm">
        <span className="text-3xl">🗺️</span>
        <p className="font-medium text-toss-subtext">네이버 지도 API 키를 설정해 주세요</p>
        <p className="text-xs text-toss-muted">.env.local 참고</p>
      </div>
    );
  }

  return (
    <>
      <Script
        src={`https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId=${clientId}`}
        strategy="afterInteractive"
        onLoad={() => {
          window.dispatchEvent(new Event("naver-maps-loaded"));
        }}
      />
      <div ref={mapRef} className="h-64 w-full" />
    </>
  );
}
