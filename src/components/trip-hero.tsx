import { tripInfo, tripMembers } from "@/data/trip";

export function TripHero() {
  return (
    <div className="rounded-2xl bg-white px-5 py-5 ring-1 ring-black/5">
      <p className="text-sm text-toss-muted">우리 넷이서</p>
      <h1 className="mt-0.5 text-2xl font-bold tracking-tight text-toss-text">
        {tripInfo.title}
      </h1>
      <p className="mt-1 text-sm text-toss-subtext">{tripInfo.subtitle}</p>

      <div className="mt-4 flex items-center gap-2.5">
        <div className="flex -space-x-1.5">
          {tripMembers.map((member) => (
            <div
              key={member.id}
              className="flex size-8 items-center justify-center rounded-full bg-toss-bg text-xs font-medium text-toss-subtext ring-2 ring-white"
              title={member.name}
            >
              {member.initial}
            </div>
          ))}
        </div>
        <p className="min-w-0 truncate text-sm text-toss-subtext">
          {tripMembers.map((m) => m.name).join(" · ")}
        </p>
      </div>
    </div>
  );
}
