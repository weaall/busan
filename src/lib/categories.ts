export interface CategoryGroup {
  id: string;
  label: string;
  match: (category: string) => boolean;
}

export const CATEGORY_GROUPS: CategoryGroup[] = [
  { id: "all", label: "전체", match: () => true },
  { id: "milmyeon", label: "밀면", match: (c) => /밀면/.test(c) },
  {
    id: "noodles",
    label: "국밥·면",
    match: (c) => /국밥|칼국수|막국수|국수|우동|라멘/.test(c),
  },
  { id: "korean", label: "한식", match: (c) => /한식|백반|찌개|냉면|분식|만두|불백/.test(c) },
  { id: "japanese", label: "일식", match: (c) => /일식|이자카야|연어|규카츠/.test(c) },
  { id: "chinese", label: "중식", match: (c) => /중식|짜장|탕수/.test(c) },
  {
    id: "pocha",
    label: "포차·술집",
    match: (c) => /포차|술집|주점|펍|맥주|야장|혼술|와인|라운지/.test(c),
  },
  {
    id: "meat",
    label: "고기·구이",
    match: (c) => /고기|갈비|곱창|족발|함박|소고기|오리|석쇠|등갈비/.test(c),
  },
  {
    id: "seafood",
    label: "횟집·해산물",
    match: (c) => /횟집|해산물|조개|초장|아구|재첩|돌게|장어/.test(c),
  },
  {
    id: "cafe",
    label: "카페·디저트",
    match: (c) => /카페|디저트|베이커리|젤라|과자|브런치/.test(c),
  },
  { id: "western", label: "양식", match: (c) => /피자|양식|이탈리|파스타/.test(c) },
  { id: "asian", label: "아시안", match: (c) => /베트남|태국|대만/.test(c) },
  { id: "market", label: "시장·거리", match: (c) => /시장|거리|노상/.test(c) },
  { id: "other", label: "기타", match: () => false },
];

export function getCategoryGroupId(category: string): string {
  const group = CATEGORY_GROUPS.find((g) => g.id !== "all" && g.match(category));
  return group?.id ?? "other";
}
