export interface Restaurant {
  id: string;
  category: string;
  name: string;
  address: string;
  menus: string[];
  lat: number;
  lng: number;
  naverMapUrl: string;
  naverLink?: string | null;
  geocodeStatus?: "ok" | "failed" | "area";
  naverMatchTitle?: string;
  rating?: number;
  reviewCount?: number;
}

export interface RestaurantWithLocation extends Restaurant {
  distanceMeters: number | null;
  naverRating?: number;
  naverReviewCount?: number;
}
