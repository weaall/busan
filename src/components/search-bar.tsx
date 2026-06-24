"use client";

import { Input } from "@/components/ui/input";
import { Search, X } from "lucide-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export function SearchBar({
  value,
  onChange,
  placeholder = "식당 이름, 메뉴로 검색",
}: SearchBarProps) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-toss-muted" />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-12 rounded-2xl border-0 bg-white pl-11 pr-11 text-base shadow-sm ring-1 ring-black/5 placeholder:text-toss-muted focus-visible:ring-2 focus-visible:ring-toss-blue"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-toss-muted hover:bg-gray-100"
          aria-label="검색어 지우기"
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  );
}
