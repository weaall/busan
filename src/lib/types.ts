export interface Restaurant {
  id: string;
  /** 음식 종류 (예: 밀면, 장어덮밥) */
  category: string;
  /** 가게 이름 */
  name: string;
  address: string;
  menus: string[];
  /** 네이버 검색용 쿼리 (기본값: name) */
  naverQuery?: string;
  /** 네이버 플레이스 ID (있으면 정확한 링크/별점 조회에 사용) */
  naverPlaceId?: string;
  /** 수동 입력 별점 (네이버 API에 별점이 없을 때 대비) */
  rating?: number;
  reviewCount?: number;
}

export interface RestaurantWithLocation extends Restaurant {
  lat: number;
  lng: number;
  distanceMeters: number | null;
  naverLink?: string;
  naverRating?: number;
  naverReviewCount?: number;
}
