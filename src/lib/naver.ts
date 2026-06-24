/** 네이버 로컬 검색 API mapx/mapy → WGS84 */
export function naverCoordToLatLng(mapx: string, mapy: string) {
  return {
    lat: Number(mapy) / 10_000_000,
    lng: Number(mapx) / 10_000_000,
  };
}

export function buildNaverMapSearchUrl(query: string) {
  return `https://map.naver.com/v5/search/${encodeURIComponent(query)}`;
}

export function buildNaverPlaceUrl(placeId: string) {
  return `https://map.naver.com/p/entry/place/${placeId}`;
}

export function stripHtmlTags(text: string) {
  return text.replace(/<[^>]*>/g, "");
}
