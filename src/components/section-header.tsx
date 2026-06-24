interface SectionHeaderProps {
  title: string;
  description?: string;
  count?: number;
}

export function SectionHeader({ title, description, count }: SectionHeaderProps) {
  return (
    <div className="flex items-end justify-between gap-2">
      <div>
        <h2 className="text-base font-bold text-toss-text">{title}</h2>
        {description && (
          <p className="mt-0.5 text-xs text-toss-muted">{description}</p>
        )}
      </div>
      {count != null && (
        <span className="shrink-0 rounded-full bg-toss-blue/10 px-2.5 py-1 text-xs font-semibold text-toss-blue">
          {count}곳
        </span>
      )}
    </div>
  );
}
