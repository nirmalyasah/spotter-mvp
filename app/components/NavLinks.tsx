"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icon, { type IconName } from "./Icon";

const LINKS: [string, string, IconName][] = [["/app", "Today", "dumbbell"], ["/app/plan", "Plan", "calendar"], ["/app/library", "Library", "book"], ["/app/progress", "Progress", "chart"], ["/app/coach", "Coach", "chat"]];

export default function NavLinks({ mobile = false }: { mobile?: boolean }) {
  const path = usePathname();
  return (
    <div className={mobile ? "grid grid-cols-5" : "flex gap-1"}>
      {LINKS.map(([href, label, icon]) => {
        const active = href === "/app" ? path === "/app" : path.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={active ? "page" : undefined}
            className={mobile
              ? `flex min-h-14 flex-col items-center justify-center gap-0.5 py-2 text-xs font-bold transition ${active ? "text-emerald-700" : "text-slate-600"}`
              : `flex min-h-11 items-center gap-2 rounded-lg px-3 py-2 text-base font-semibold transition ${active ? "bg-emerald-50 text-emerald-700" : "text-slate-600 hover:bg-slate-100"}`}>
            {mobile
              ? <span className={`grid h-8 w-14 place-items-center rounded-full transition ${active ? "bg-emerald-100" : ""}`}><Icon name={icon} className="h-6 w-6" /></span>
              : <Icon name={icon} className="h-5 w-5" />}
            {label}
          </Link>);
      })}
    </div>
  );
}
