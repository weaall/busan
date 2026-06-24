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
        <span className="shrink-0 text-xs text-toss-muted">{count}곳</span>
      )}
    </div>
  );
}
