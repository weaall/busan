import type { Restaurant } from "@/lib/types";
import restaurantsData from "@/data/restaurants.json";

const BUSAN_CENTER = { lat: 35.1796, lng: 129.0756 };

type RestaurantJsonRow = Omit<Restaurant, "lat" | "lng"> & {
  lat: number | null;
  lng: number | null;
};

export const restaurants: Restaurant[] = (
  restaurantsData as RestaurantJsonRow[]
).map((r) => ({
  ...r,
  lat: r.lat ?? BUSAN_CENTER.lat,
  lng: r.lng ?? BUSAN_CENTER.lng,
}));

export const restaurantStats = {
  total: restaurants.length,
  withCoords: (restaurantsData as RestaurantJsonRow[]).filter(
    (r) => r.lat != null,
  ).length,
};
