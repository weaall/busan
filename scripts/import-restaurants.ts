/**
 * CSV → restaurants.json
 * 네이버 검색 API: 식당명 검색 → 부산 결과 중 주소 유사도로 매칭
 * 실행: npm run import:restaurants
 */

import { readFileSync, writeFileSync } from "fs";
import { join } from "path";

interface RawRow {
  category: string;
  name: string;
  address: string;
  menus: string[];
}

interface NaverLocalItem {
  title: string;
  link: string;
  address: string;
  roadAddress: string;
  mapx: string;
  mapy: string;
}

interface AddressParts {
  district: string;
  dong: string;
  road: string;
  number: string;
}

interface RestaurantJson {
  id: string;
  category: string;
  name: string;
  address: string;
  menus: string[];
  lat: number | null;
  lng: number | null;
  naverMapUrl: string;
  naverLink: string | null;
  geocodeStatus: "ok" | "failed" | "area";
  naverMatchTitle?: string;
  matchScore?: number;
}

const MIN_MATCH_SCORE = 5;

function loadEnv() {
  const envPath = join(process.cwd(), ".env.local");
  try {
    const content = readFileSync(envPath, "utf-8");
    for (const line of content.split("\n")) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const [key, ...rest] = trimmed.split("=");
      if (key && rest.length) process.env[key.trim()] = rest.join("=").trim();
    }
  } catch {
    /* ignore */
  }
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w가-힣]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (ch === "," && !inQuotes) {
      fields.push(current.trim());
      current = "";
      continue;
    }
    current += ch;
  }
  fields.push(current.trim());
  return fields;
}

function parseMenus(menuField: string): string[] {
  return menuField
    .split(/[,·]/)
    .map((m) => m.trim())
    .filter(Boolean);
}

function stripHtml(text: string) {
  return text.replace(/<[^>]*>/g, "");
}

function normalize(text: string) {
  return stripHtml(text).replace(/\s/g, "").toLowerCase();
}

function simplifyAddress(address: string): string {
  return address
    .replace(/\s*\([^)]*\)/g, "")
    .replace(/,\s*\d+층.*$/, "")
    .replace(/,\s*\d+~\d+층.*$/, "")
    .replace(/일대$/, "")
    .trim();
}

function extractCoreName(name: string): string {
  return name.replace(/\(.*?\)/g, "").trim();
}

function parseAddressParts(address: string): AddressParts {
  const district = address.match(/부산(?:광역시)?\s*([가-힣]+[구군])/)?.[1] ?? "";
  const dong =
    address.match(/\(([가-힣0-9]+동[^),]*)/)?.[1]?.trim() ??
    address.match(/([가-힣]+동)/)?.[1] ??
    "";
  const roadMatch = address.match(
    /(?:구|군)\s+([가-힣0-9]+(?:로|길|대로)(?:\d+번길)?(?:\s*\d+[-\d]*)?)/,
  );
  const road = roadMatch?.[1]?.replace(/\s+\d+.*$/, "") ?? "";
  const number =
    address.match(/(\d+(?:-\d+)?)(?:\s|,|\(|$)/)?.[1] ??
    address.match(/번길\s*(\d+(?:-\d+)?)/)?.[1] ??
    "";
  return { district, dong, road, number };
}

function isAreaPlace(address: string, name: string): boolean {
  if (/포차거리$|포장마차거리$|양곱창 거리$/.test(name)) return true;
  if (name === "자갈치시장" || name === "동래시장") return true;
  if (name.includes("노상")) return true;
  if (address.includes(" 일대") && !/\d+-\d+/.test(address)) return true;
  return false;
}

function buildNaverMapUrl(name: string, address: string): string {
  const query = `${name} ${simplifyAddress(address)}`.trim();
  return `https://map.naver.com/v5/search/${encodeURIComponent(query)}`;
}

function naverCoordToLatLng(mapx: string, mapy: string) {
  return {
    lat: Number(mapy) / 10_000_000,
    lng: Number(mapx) / 10_000_000,
  };
}

function parseCsv(content: string): RawRow[] {
  const lines = content.trim().split(/\r?\n/).slice(1);
  const rows: RawRow[] = [];

  for (const line of lines) {
    if (!line.trim()) continue;
    const fields = parseCsvLine(line);
    if (fields.length < 4) continue;
    const [category, name, address, ...menuParts] = fields;
    rows.push({
      category,
      name,
      address,
      menus: parseMenus(menuParts.join(",")),
    });
  }
  return rows;
}

function isBusanItem(item: NaverLocalItem): boolean {
  const addr = `${item.address} ${item.roadAddress}`;
  return /부산/.test(addr);
}

function scoreMatch(
  item: NaverLocalItem,
  name: string,
  address: string,
): number {
  if (!isBusanItem(item)) return -1;

  const parts = parseAddressParts(address);
  const itemAddr = normalize(`${item.roadAddress} ${item.address}`);
  const title = normalize(stripHtml(item.title));
  const coreName = normalize(extractCoreName(name));
  const fullName = normalize(name);

  let score = 0;

  if (title === coreName || title === fullName) score += 12;
  else if (title.includes(coreName) || coreName.includes(title)) score += 8;
  else if (title.includes(fullName) || fullName.includes(title)) score += 6;
  else {
    const coreWords = coreName.split(/[^가-힣a-z0-9]/).filter((w) => w.length >= 2);
    for (const w of coreWords) {
      if (title.includes(w)) score += 2;
    }
  }

  if (parts.district && itemAddr.includes(normalize(parts.district))) score += 6;
  if (parts.dong && itemAddr.includes(normalize(parts.dong))) score += 5;

  const roadKey = normalize(parts.road.replace(/\d+번길$/, ""));
  if (parts.road && itemAddr.includes(roadKey)) score += 4;

  if (parts.number && itemAddr.includes(normalize(parts.number))) score += 4;

  const addrSnippet = normalize(simplifyAddress(address)).slice(0, 12);
  if (addrSnippet.length >= 6 && itemAddr.includes(addrSnippet)) score += 3;

  return score;
}

function pickBestMatch(
  items: NaverLocalItem[],
  name: string,
  address: string,
): { item: NaverLocalItem; score: number } | null {
  const ranked = items
    .map((item) => ({ item, score: scoreMatch(item, name, address) }))
    .filter((r) => r.score >= MIN_MATCH_SCORE)
    .sort((a, b) => b.score - a.score);

  return ranked[0] ?? null;
}

async function searchNaverLocal(
  query: string,
  clientId: string,
  clientSecret: string,
): Promise<NaverLocalItem[]> {
  const url = new URL("https://openapi.naver.com/v1/search/local.json");
  url.searchParams.set("query", query);
  url.searchParams.set("display", "10");

  const response = await fetch(url.toString(), {
    headers: {
      "X-Naver-Client-Id": clientId,
      "X-Naver-Client-Secret": clientSecret,
    },
  });

  if (!response.ok) return [];

  const data = (await response.json()) as { items?: NaverLocalItem[] };
  return (data.items ?? []).filter((item) => item.mapx && item.mapy);
}

async function geocodeAddress(
  address: string,
  mapId: string,
  mapSecret: string,
): Promise<{ lat: number; lng: number } | null> {
  const url = new URL("https://naveropenapi.apigw.ntruss.com/map-geocode/v2/geocode");
  url.searchParams.set("query", address);

  const response = await fetch(url.toString(), {
    headers: {
      "X-NCP-APIGW-API-KEY-ID": mapId,
      "X-NCP-APIGW-API-KEY": mapSecret,
    },
  });

  if (!response.ok) return null;

  const data = (await response.json()) as {
    addresses?: Array<{ x: string; y: string }>;
  };
  const first = data.addresses?.[0];
  if (!first) return null;

  return { lat: Number(first.y), lng: Number(first.x) };
}

function buildSearchQueries(name: string, isArea: boolean): string[] {
  const core = extractCoreName(name);
  if (isArea) return [`부산 ${name}`, name];
  return [
    `${core} 부산`,
    `부산 ${core}`,
    name,
    `${name} 부산`,
  ];
}

async function resolveLocation(
  row: RawRow,
  isArea: boolean,
  searchId: string,
  searchSecret: string,
  mapId?: string,
  mapSecret?: string,
): Promise<{
  lat: number | null;
  lng: number | null;
  naverLink: string | null;
  naverMatchTitle?: string;
  matchScore?: number;
  geocodeStatus: RestaurantJson["geocodeStatus"];
}> {
  const seen = new Set<string>();
  let allItems: NaverLocalItem[] = [];

  for (const query of buildSearchQueries(row.name, isArea)) {
    const items = await searchNaverLocal(query, searchId, searchSecret);
    for (const item of items) {
      const key = `${item.mapx}-${item.mapy}`;
      if (!seen.has(key)) {
        seen.add(key);
        allItems.push(item);
      }
    }
    await sleep(100);

    const match = pickBestMatch(allItems, row.name, row.address);
    if (match) {
      const coords = naverCoordToLatLng(match.item.mapx, match.item.mapy);
      return {
        ...coords,
        naverLink: match.item.link || null,
        naverMatchTitle: stripHtml(match.item.title),
        matchScore: match.score,
        geocodeStatus: "ok",
      };
    }
  }

  if (mapId && mapSecret) {
    const coords = await geocodeAddress(row.address, mapId, mapSecret);
    if (coords) {
      return { ...coords, naverLink: null, geocodeStatus: "ok" };
    }
  }

  if (isArea && allItems.length > 0) {
    const busan = allItems.find(isBusanItem) ?? allItems[0];
    const coords = naverCoordToLatLng(busan.mapx, busan.mapy);
    return {
      ...coords,
      naverLink: busan.link || null,
      naverMatchTitle: stripHtml(busan.title),
      geocodeStatus: "ok",
    };
  }

  return {
    lat: null,
    lng: null,
    naverLink: null,
    geocodeStatus: isArea ? "area" : "failed",
  };
}

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function main() {
  loadEnv();

  const clientId = process.env.NAVER_SEARCH_CLIENT_ID;
  const clientSecret = process.env.NAVER_SEARCH_CLIENT_SECRET;
  const mapId = process.env.NAVER_MAP_CLIENT_ID;
  const mapSecret = process.env.NAVER_MAP_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error(".env.local에 NAVER_SEARCH_CLIENT_ID/SECRET이 필요합니다.");
  }

  const csvPath =
    process.argv[2] ?? join(process.cwd(), "data/source/restaurants.csv");
  const outPath = join(process.cwd(), "src/data/restaurants.json");

  const content = readFileSync(csvPath, "utf-8");
  const rows = parseCsv(content);
  const idCount = new Map<string, number>();
  const results: RestaurantJson[] = [];

  console.log(`총 ${rows.length}개 파싱 (식당명 검색 → 부산 + 주소 유사도 매칭)`);

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const baseId = slugify(row.name) || `item-${i}`;
    const count = (idCount.get(baseId) ?? 0) + 1;
    idCount.set(baseId, count);
    const id = count > 1 ? `${baseId}-${count}` : baseId;

    const isArea = isAreaPlace(row.address, row.name);
    const resolved = await resolveLocation(
      row,
      isArea,
      clientId,
      clientSecret,
      mapId,
      mapSecret,
    );

    results.push({
      id,
      category: row.category,
      name: row.name,
      address: row.address,
      menus: row.menus,
      lat: resolved.lat,
      lng: resolved.lng,
      naverMapUrl: buildNaverMapUrl(row.name, row.address),
      naverLink: resolved.naverLink,
      geocodeStatus: resolved.lat != null ? "ok" : resolved.geocodeStatus,
      naverMatchTitle: resolved.naverMatchTitle,
      matchScore: resolved.matchScore,
    });

    if ((i + 1) % 20 === 0) console.log(`  ${i + 1}/${rows.length}...`);
    await sleep(150);
  }

  const ok = results.filter((r) => r.geocodeStatus === "ok").length;
  const failed = results.filter((r) => r.geocodeStatus === "failed").length;
  const area = results.filter((r) => r.geocodeStatus === "area" && r.lat == null).length;

  writeFileSync(outPath, JSON.stringify(results, null, 2), "utf-8");

  console.log("\n완료:", outPath);
  console.log(`  매칭 OK: ${ok}`);
  console.log(`  실패: ${failed}`);
  console.log(`  구역(좌표 없음): ${area}`);

  if (failed > 0) {
    console.log("\n실패 목록:");
    results
      .filter((r) => r.geocodeStatus === "failed")
      .forEach((r) => console.log(`  - ${r.name}`));
  }
}

main().catch(console.error);
