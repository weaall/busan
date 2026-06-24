import { tripInfo, tripMembers } from "@/data/trip";

export function TripHero() {
  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1B64DA] via-[#3182F6] to-[#5BA3FF] px-5 py-6 text-white shadow-lg shadow-toss-blue/20">
      <div className="pointer-events-none absolute -right-6 -top-6 size-32 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute -bottom-10 -left-4 size-24 rounded-full bg-white/10" />
      <div className="pointer-events-none absolute right-8 bottom-4 text-5xl opacity-20">
        {tripInfo.emoji}
      </div>

      <div className="relative">
        <p className="text-sm font-medium text-white/80">우리 넷이서 떠나는</p>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight">
          {tripInfo.title}
        </h1>
        <p className="mt-1 text-sm text-white/75">{tripInfo.subtitle}</p>

        <div className="mt-5 flex items-center gap-3">
          <div className="flex -space-x-2">
            {tripMembers.map((member) => (
              <div
                key={member.id}
                className="flex size-10 items-center justify-center rounded-full border-2 border-white/30 text-sm font-bold shadow-sm"
                style={{
                  backgroundColor: member.bgColor,
                  color: member.color,
                }}
                title={member.name}
              >
                {member.initial}
              </div>
            ))}
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-white/70">함께 가는 친구</p>
            <p className="truncate text-sm font-semibold">
              {tripMembers.map((m) => m.name).join(" · ")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
