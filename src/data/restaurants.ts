import type { Restaurant } from "@/lib/types";

/**
 * 부산 여행 맛집 리스트
 * 새 식당 추가: 아래 배열에 객체 하나만 더 넣으면 됩니다.
 */
export const restaurants: Restaurant[] = [
  {
    id: "namcheon-gaya-milmyeon",
    category: "밀면",
    name: "남천가야밀면",
    address: "부산 수영구 황령대로489번길 10 (남천동), 1층",
    menus: ["밀면", "비빔밀면", "만두"],
  },
  {
    id: "gook-eel-rice",
    category: "장어덮밥",
    name: "고옥",
    address: "부산 수영구 광남로 6 (남천동), 1층",
    menus: ["민물장어덮밥 (히츠마부시)"],
  },
];
