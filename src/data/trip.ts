export interface TripMember {
  id: string;
  name: string;
  /** 아바타 이니셜 */
  initial: string;
  color: string;
  bgColor: string;
}

export const tripMembers: TripMember[] = [
  {
    id: "kyungwon",
    name: "김경원",
    initial: "경",
    color: "#1B64DA",
    bgColor: "#E8F3FF",
  },
  {
    id: "yuseok",
    name: "김유석",
    initial: "유",
    color: "#00A661",
    bgColor: "#E5F9F0",
  },
  {
    id: "haram",
    name: "김하람",
    initial: "하",
    color: "#F04452",
    bgColor: "#FFEBEE",
  },
  {
    id: "donghyun",
    name: "위동현",
    initial: "동",
    color: "#8B5CF6",
    bgColor: "#F3EEFF",
  },
];

export const tripInfo = {
  title: "부산 여행",
  subtitle: "맛집 탐방",
  emoji: "🌊",
  memberCount: tripMembers.length,
};
