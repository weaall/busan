"use client";

import { formatDistance } from "@/lib/distance";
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

function buildMarkerHtml(
  restaurant: RestaurantWithLocation,
  isSelected: boolean,
) {
  const distanceLabel =
    restaurant.distanceMeters != null
      ? formatDistance(restaurant.distanceMeters)
      : null;

  const bg = isSelected ? "#3182F6" : "#FFFFFF";
  const textColor = isSelected ? "#FFFFFF" : "#191F28";
  const subColor = isSelected ? "rgba(255,255,255,.85)" : "#8B95A1";
  const border = isSelected ? "#3182F6" : "#E5E8EB";
  const name = restaurant.name.length > 8
    ? `${restaurant.name.slice(0, 8)}…`
    : restaurant.name;

  return `
    <div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-4px)">
      <div style="
        background:${bg};
        color:${textColor};
        border:1.5px solid ${border};
        border-radius:10px;
        padding:5px 9px;
        box-shadow:0 1px 4px rgba(0,0,0,.08);
        font-family:Pretendard,-apple-system,sans-serif;
        white-space:nowrap;
        min-width:52px;
        text-align:center;
      ">
        <div style="font-size:11px;font-weight:600;line-height:1.3;color:${textColor}">${name}</div>
        ${
          distanceLabel
            ? `<div style="font-size:11px;font-weight:600;margin-top:1px;color:${subColor}">${distanceLabel}</div>`
            : `<div style="font-size:10px;font-weight:500;margin-top:1px;color:${subColor}">거리 미확인</div>`
        }
      </div>
      <div style="
        width:0;height:0;
        border-left:5px solid transparent;
        border-right:5px solid transparent;
        border-top:6px solid ${border};
        margin-top:-1px;
      "></div>
    </div>
  `;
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
            '<div style="display:flex;flex-direction:column;align-items:center"><div style="width:12px;height:12px;background:#3182F6;border:2px solid white;border-radius:50%;box-shadow:0 1px 4px rgba(0,0,0,.15)"></div></div>',
          anchor: new window.naver.maps.Point(6, 6),
        },
      });
      markersRef.current.push(userMarker);
    }

    restaurants.forEach((restaurant) => {
      const isSelected = restaurant.id === selectedId;
      const marker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(restaurant.lat, restaurant.lng),
        map: mapInstanceRef.current!,
        title: restaurant.name,
        icon: {
          content: buildMarkerHtml(restaurant, isSelected),
          anchor: new window.naver.maps.Point(
            isSelected ? 50 : 46,
            isSelected ? 58 : 54,
          ),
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
      <div className="flex h-64 flex-col items-center justify-center gap-1 bg-toss-bg px-6 text-center text-sm">
        <p className="font-medium text-toss-subtext">지도를 불러오려면 API 키가 필요해요</p>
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
      <div ref={mapRef} className="h-72 w-full" />
    </>
  );
}
