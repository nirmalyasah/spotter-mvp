import Icon from "./Icon";

// Streak flame, a ring that fills as you hit this week's goal, and your total workouts.
export default function StatTiles({ streak, thisWeek, perWeek, total }: { streak: number; thisWeek: number; perWeek: number; total: number }) {
  const goal = Math.max(1, perWeek || 3);
  const pct = Math.min(1, thisWeek / goal);
  const done = thisWeek >= goal;
  const R = 22, C = 2 * Math.PI * R;
  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="card !p-4 text-center">
        <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-orange-100 text-energy-dark"><Icon name="flame" className="h-5 w-5" /></span>
        <p className="mt-1.5 font-display text-4xl font-extrabold leading-none">{streak}</p>
        <p className="text-sm text-slate-600">week streak</p>
      </div>
      <div className="card !p-4 text-center">
        <div className="relative mx-auto h-[52px] w-[52px]">
          <svg viewBox="0 0 52 52" className="h-full w-full -rotate-90" role="img" aria-label={`${thisWeek} of ${goal} workouts this week`}>
            <circle cx="26" cy="26" r={R} fill="none" stroke="#e2e8f0" strokeWidth="6" />
            <circle cx="26" cy="26" r={R} fill="none" stroke={done ? "#f97316" : "#059669"} strokeWidth="6" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - pct)} style={{ transition: "stroke-dashoffset .6s ease" }} />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-display text-xl font-extrabold">{thisWeek}/{goal}</span>
        </div>
        <p className="mt-1.5 text-sm text-slate-600">{done ? "week goal hit" : "this week"}</p>
      </div>
      <div className="card !p-4 text-center">
        <span className="mx-auto grid h-9 w-9 place-items-center rounded-full bg-emerald-100 text-emerald-700"><Icon name="trophy" className="h-5 w-5" /></span>
        <p className="mt-1.5 font-display text-4xl font-extrabold leading-none">{total}</p>
        <p className="text-sm text-slate-600">workouts</p>
      </div>
    </div>
  );
}
