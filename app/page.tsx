import Link from "next/link";
import Logo from "./components/Logo";
import NameStart from "./components/NameStart";
import Icon, { type IconName } from "./components/Icon";
import { APP, FREE } from "@/lib/config";
import { currentUser } from "@/lib/auth";

const FEATURES: [IconName, string, string][] = [
  ["dumbbell", "Your next exercise, explained", "Which machine, where to set the seat, how much weight, how many reps. No more wandering around the gym."],
  ["sparkles", "A plan built for you", "Tell Spotter you're nervous in your own words. The AI builds a 3-day plan from the machines your gym really has."],
  ["chart", "Weights that update themselves", "Hit every rep and next session's weight goes up by a safe, small step. Miss them and it holds. No spreadsheets."],
  ["repeat", "A comeback after missed days", "Away for 3 days? Spotter writes a shorter, gentler session waiting for you. No guilt, just a way back in."],
  ["search", "Know why you stalled (Plus)", "When your weight hasn't moved in 3 weeks, Spotter spots it, explains why, and gives you 3 things to try."],
  ["chat", "Ask Spotter anything", "Not sure how a machine works or how heavy to go? Ask your AI coach in plain words and get a plain answer."],
  ["shield", "Safety first, always", "Under 18, over 55, or any pain or health condition? Spotter won't guess. It asks you to check with a trainer or doctor."],
];
const FAQ = [
  ["How does the free version work?", `You can try Spotter once, free: sign up with just your name, get your AI-built plan, and do your first ${FREE.workouts} workouts (one full lap of your 3-day plan). No card needed.`],
  ["What do I get with Spotter Plus?", `Plus is the paid version for people who train every day, planned at ₹${APP.plusPriceInr} a month: unlimited workouts with automatic weight progression, comeback sessions after missed days, the plateau check, unlimited coach chat and unlimited plan rebuilds. It's coming soon and isn't on sale yet. You can join the waitlist inside the app.`],
  ["Do I need an email or password to start?", "No. You just tell us your name. You'll get a short access code to save, which lets you log back in from another phone or browser."],
  ["What if I lose my phone or clear my browser?", "Use your access code on the Log in page to get straight back in. If you didn't save one, you'll need to start fresh, so it's worth a screenshot. You can make a new code any time in Settings."],
  ["Is Spotter a replacement for a trainer or doctor?", "No. Spotter gives general beginner guidance. If you have pain, an injury or a health condition, or you're under 18 or over 55, it stops and asks you to talk to a qualified professional first."],
  ["Does it work for my gym?", "You tick the machines and weights your gym has during setup, and Spotter only plans with those. You can change the list any time."],
  ["What does the AI actually do?", "It understands your goals and worries and picks fitting exercises from our fixed library. Sets, reps, weights and safety rules are plain code, so they behave the same way every time."],
  ["What happens to my data?", "Your name, answers and workout logs are used only to run your plan. You can delete your account and all of your data from Settings at any time."],
];

const navLink = "hidden rounded-lg px-3 py-2.5 text-emerald-100 transition hover:bg-white/10 hover:text-white sm:block";

export default async function Home() {
  const user = await currentUser();
  return (
    <main>
      {/* HERO: dark, high contrast, with colour blocks and one orange call-to-action */}
      <div className="relative overflow-hidden bg-emerald-950 text-white">
        <div aria-hidden className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/20" />
        <div aria-hidden className="pointer-events-none absolute -bottom-32 left-1/3 h-80 w-80 rotate-12 rounded-[3rem] bg-lime-400/10" />
        <header className="relative mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
          <Logo light />
          <nav className="flex items-center gap-1 text-base font-semibold" aria-label="Main">
            <a href="#how" className={navLink}>How it works</a>
            <a href="#pricing" className={navLink}>Pricing</a>
            <a href="#faq" className={navLink}>FAQ</a>
            {user ? <Link href="/app" className="btn btn-energy !min-h-11 !py-2">Open app</Link> : (<>
              <Link href="/login" className="rounded-lg px-3 py-2.5 text-emerald-100 transition hover:bg-white/10 hover:text-white">I have a code</Link>
              <Link href="/signup" className="btn btn-energy !min-h-11 !py-2">Join free</Link></>)}
          </nav>
        </header>

        <section className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-10 md:grid-cols-[1.15fr_.85fr] md:pt-16">
          <div className="animate-in">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold uppercase tracking-widest text-lime-300 ring-1 ring-white/15">
              <Icon name="sparkles" className="h-4 w-4" /> AI gym buddy for beginners
            </span>
            <h1 className="mt-5 text-[3.4rem] font-extrabold uppercase leading-[.92] tracking-tight sm:text-8xl">
              Never wonder <span className="text-energy">what to do</span> at the gym again.
            </h1>
            <p className="mt-6 max-w-xl text-xl text-emerald-50/90">Spotter tells you exactly what to do next: which machine, how to set it up, how much weight. And it gets you back on track after a missed week. No embarrassment, no guessing.</p>
            <div className="mt-8">
              {user ? <Link href="/app" className="btn btn-energy text-lg">Open your plan <Icon name="arrow" className="h-5 w-5" /></Link> : <NameStart big dark button="Start free" />}
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-base text-emerald-100">
              {["First 3 workouts free", "No email or card", "Safety checks built in"].map((x) => (
                <li key={x} className="flex items-center gap-2"><Icon name="check-circle" className="h-5 w-5 text-lime-300" />{x}</li>))}
            </ul>
          </div>

          <div className="relative mx-auto w-full max-w-sm animate-in [animation-delay:120ms]">
            <div aria-hidden className="absolute -right-5 -top-5 h-full w-full rotate-6 rounded-[2rem] bg-energy" />
            <div aria-hidden className="absolute -bottom-4 -left-4 h-24 w-24 rounded-3xl bg-lime-400" />
            <div className="relative rounded-[1.75rem] bg-white p-6 text-slate-900 shadow-2xl">
              <div className="flex items-center justify-between"><span className="chip">Exercise 1 of 4</span><span className="text-sm font-semibold text-slate-500">Day 1</span></div>
              <p className="mt-3 font-display text-4xl font-extrabold leading-none">Chest Press</p>
              <p className="mt-1 text-slate-600">Seated chest press machine</p>
              <p className="mt-3 font-display text-5xl font-extrabold leading-none text-emerald-700">20 kg <span className="text-slate-900">· 3 × 10</span></p>
              <ol className="mt-4 list-decimal space-y-1 pl-5 text-slate-700">
                <li>Adjust the seat so the handles are level with your chest.</li>
                <li>Keep your back flat and your feet on the floor.</li>
                <li>Push forward until your arms are almost straight.</li>
              </ol>
              <div className="mt-4 grid grid-cols-3 gap-2">{[1, 2, 3].map((n) => <div key={n} className={`flex items-center justify-center gap-1 rounded-lg py-2.5 text-sm font-bold ${n === 1 ? "bg-emerald-700 text-white" : "bg-slate-100 text-slate-600"}`}>{n === 1 ? <Icon name="check" className="h-4 w-4" /> : null}Set {n}</div>)}</div>
              <div className="mt-4 flex items-center gap-2 rounded-xl bg-orange-50 px-3 py-2 text-sm font-semibold text-energy-dark ring-1 ring-orange-200">
                <Icon name="trophy" className="h-5 w-5" /> All sets done? Next time: 22.5 kg
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* THE PROBLEM, with the real research number */}
      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-4xl font-extrabold sm:text-6xl">The first 3–4 months are the hardest.</h2>
          <p className="mt-4 max-w-3xl text-xl text-slate-600">Beginners pay for a gym and then barely use it. They're too embarrassed to ask, they don't know the machines, and after a missed week they never restart.</p>
          <div className="mt-10 grid gap-4 md:grid-cols-[1fr_2fr]">
            <div className="rounded-3xl bg-slate-900 p-7 text-white">
              <p className="font-display text-8xl font-extrabold leading-none text-energy">12<span className="text-white/60">/40</span></p>
              <p className="mt-3 text-lg text-slate-200">beginner posts we collected were about exactly this. The top struggle: <b className="text-white">not knowing what to do</b>.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {([["dumbbell", "Not knowing what to do", "“I feel completely lost and overwhelmed.”"], ["heart", "Gym anxiety", "Too embarrassed to ask anyone, so they guess."], ["repeat", "Can't restart", "One missed week turns into months."]] as [IconName, string, string][]).map(([i, t, d]) => (
                <div key={t} className="rounded-3xl bg-slate-50 p-6 ring-1 ring-slate-200">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-orange-100 text-energy-dark"><Icon name={i} className="h-6 w-6" /></span>
                  <p className="mt-4 font-display text-2xl font-bold">{t}</p><p className="mt-1 text-slate-600">{d}</p>
                </div>))}
            </div>
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-4xl font-extrabold sm:text-6xl">How it works</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[["01", "Tell Spotter about you", "Type your name, then answer 5 quick questions in your own words, including what makes you nervous. Tick the machines your gym has."], ["02", "Get your plan and your next exercise", "A 3-day beginner plan, shown one exercise at a time with setup steps and the right starting weight."], ["03", "Tap, lift, repeat", "Tap each set as you finish. Weights go up on their own, and if you disappear for 3 days Spotter brings you back gently."]].map(([n, t, d]) => (
            <div key={n} className="card relative overflow-hidden !p-7">
              <span className="font-display text-7xl font-extrabold leading-none text-emerald-600/20">{n}</span>
              <p className="mt-2 font-display text-3xl font-bold">{t}</p><p className="mt-2 text-lg text-slate-600">{d}</p>
            </div>))}
        </div>
      </section>

      <section className="bg-slate-900 text-white">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="text-4xl font-extrabold sm:text-6xl">Everything a nervous beginner needs</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map(([i, t, d]) => (
              <div key={t} className="rounded-3xl bg-white/5 p-6 ring-1 ring-white/10 transition hover:-translate-y-0.5 hover:bg-white/10">
                <span className="grid h-12 w-12 place-items-center rounded-xl bg-energy text-slate-950"><Icon name={i} className="h-6 w-6" /></span>
                <p className="mt-4 font-display text-2xl font-bold">{t}</p><p className="mt-1 text-lg text-slate-300">{d}</p>
              </div>))}
          </div>
        </div>
      </section>

      <section id="pricing" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-4xl font-extrabold sm:text-6xl">Try it free. Upgrade if you love it.</h2>
        <p className="mt-3 text-center text-xl text-slate-600">Two simple versions. Start with a free first lap, no card needed.</p>
        <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
          <div className="card !p-7">
            <p className="font-display text-2xl font-bold">Try free</p>
            <p className="mt-2 font-display text-7xl font-extrabold leading-none">₹0</p><p className="mt-1 text-slate-500">one time, when you sign up</p>
            <ul className="mt-6 space-y-3 text-lg text-slate-700">
              {[`Your first ${FREE.workouts} workouts (one full lap of your plan)`, `AI-built plan for your gym (${FREE.planBuilds} builds)`, "Step-by-step exercise cards and rest timer", "Full exercise library", "Progress charts", `${FREE.coachQuestions} questions for the AI coach`].map((x) => <li key={x} className="flex gap-3"><Icon name="check" className="mt-1 h-5 w-5 shrink-0 text-emerald-600" />{x}</li>)}
            </ul>
            <div className="mt-7">{user ? <Link href="/app" className="btn btn-ghost w-full">Open the app</Link> : <NameStart button="Start free" />}</div>
          </div>
          <div className="card relative !p-7 ring-2 ring-emerald-500">
            <span className="chip absolute right-5 top-5">Coming soon</span>
            <p className="font-display text-2xl font-bold">Spotter Plus</p>
            <p className="mt-2 font-display text-7xl font-extrabold leading-none">₹{APP.plusPriceInr}<span className="text-xl font-semibold text-slate-500">/month</span></p><p className="mt-1 text-slate-500">planned price · for people who train every day</p>
            <ul className="mt-6 space-y-3 text-lg text-slate-700">
              {["Everything in Try free", "Unlimited workouts, every day", "Weights that go up automatically", "Comeback sessions after missed days", "Plateau check: why you stalled", "Unlimited AI coach chat", "Unlimited plan rebuilds"].map((x) => <li key={x} className="flex gap-3"><Icon name="check" className="mt-1 h-5 w-5 shrink-0 text-emerald-600" />{x}</li>)}
            </ul>
            <p className="notice mt-7 text-center">Spotter Plus isn't on sale yet. {user ? <Link href="/app/settings" className="font-semibold underline">Join the waitlist</Link> : "Start free and you can join the waitlist inside the app."}</p>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-3xl px-4 pb-16">
        <h2 className="text-4xl font-extrabold sm:text-6xl">Questions</h2>
        <div className="mt-8 space-y-3">{FAQ.map(([q, a]) => (
          <details key={q} className="card group !p-0">
            <summary className="flex min-h-14 list-none items-center justify-between gap-4 px-5 py-4 text-lg font-bold">{q}<Icon name="arrow" className="h-5 w-5 shrink-0 text-emerald-600 transition group-open:rotate-90" /></summary>
            <p className="px-5 pb-5 text-lg text-slate-600">{a}</p>
          </details>))}</div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="relative overflow-hidden rounded-3xl bg-emerald-700 px-6 py-14 text-center text-white">
          <div aria-hidden className="absolute -left-10 -top-10 h-40 w-40 rotate-12 rounded-3xl bg-energy/90" />
          <div aria-hidden className="absolute -bottom-12 -right-8 h-44 w-44 rounded-full bg-lime-400/40" />
          <h2 className="relative text-4xl font-extrabold uppercase sm:text-6xl">Walk in knowing exactly what to do.</h2>
          <Link href={user ? "/app" : "/signup"} className="btn btn-energy relative mt-7 text-lg">{user ? "Open your plan" : "Get my free plan"} <Icon name="arrow" className="h-5 w-5" /></Link>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-slate-600 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Spotter. General fitness guidance, not medical advice.</p>
          <div className="flex gap-4"><Link href="/legal" className="rounded underline-offset-4 hover:text-slate-900 hover:underline">Terms, privacy and disclaimer</Link></div>
        </div>
      </footer>
    </main>
  );
}
