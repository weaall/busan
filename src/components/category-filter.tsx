"use client";

import { CATEGORY_GROUPS } from "@/lib/categories";

interface CategoryFilterProps {
  value: string;
  onChange: (id: string) => void;
  counts: Record<string, number>;
}

export function CategoryFilter({ value, onChange, counts }: CategoryFilterProps) {
  const visible = CATEGORY_GROUPS.filter(
    (g) => g.id === "all" || (counts[g.id] ?? 0) > 0,
  );

  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 scrollbar-none">
      {visible.map((group) => {
        const active = value === group.id;
        const count = counts[group.id] ?? 0;

        return (
          <button
            key={group.id}
            type="button"
            onClick={() => onChange(group.id)}
            className={`shrink-0 rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${
              active
                ? "bg-toss-text text-white"
                : "bg-white text-toss-subtext ring-1 ring-black/5"
            }`}
          >
            {group.label}
            {group.id !== "all" && (
              <span className={`ml-1 ${active ? "text-white/80" : "text-toss-muted"}`}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
