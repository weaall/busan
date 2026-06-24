export interface TripMember {
  id: string;
  name: string;
  initial: string;
}

export const tripMembers: TripMember[] = [
  { id: "kyungwon", name: "김경원", initial: "경" },
  { id: "yuseok", name: "김유석", initial: "유" },
  { id: "haram", name: "김하람", initial: "하" },
  { id: "donghyun", name: "위동현", initial: "동" },
];

export const tripInfo = {
  title: "부산 여행",
  subtitle: "맛집 탐방",
};
