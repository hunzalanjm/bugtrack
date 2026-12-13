import { ArrowRight, Check, Code2, ShieldCheck, Users } from "lucide-react";

const roles = [
  { icon: ShieldCheck, name: "Administrator", text: "Set up projects, assign work and review submissions." },
  { icon: Code2, name: "Developer", text: "Build with AI assistance and keep changes in context." },
  { icon: Users, name: "Tester", text: "Validate features, record results and report bugs." },
];

export function About() {
  return (
    <section id="about" className="bg-[var(--section-surface)] py-24 sm:py-28 text-[var(--section-contrast-text)]">
      <div className="mx-auto grid max-w-[1160px] gap-12 px-5 sm:px-8 lg:grid-cols-[.9fr_1.1fr] lg:gap-20">
        <div><p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-[var(--brand-strong)]">One connected workflow</p><h2 className="max-w-[470px] text-4xl leading-[1.12] font-semibold tracking-[-.045em] sm:text-[46px]">One platform.<br />Complete development workflow.</h2><p className="mt-6 max-w-[470px] text-[15px] leading-7 text-[var(--section-muted)]">Bring the people and the work together. BugTrack AI connects project planning, development submissions, testing records and bug tracking in one shared workspace.</p><a href="#how-it-works" className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[var(--accent-foreground)] hover:underline">See how teams work <ArrowRight size={15} /></a></div>
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">{roles.map(({ icon: Icon, name, text }, index) => <div key={name} className="flex gap-4 rounded-xl border border-[var(--section-border)] bg-[var(--section-surface-muted)] p-5 transition hover:border-[var(--brand-strong)]"><div className="grid size-10 shrink-0 place-items-center rounded-lg bg-[var(--section-surface)] text-[var(--accent-foreground)] shadow-sm ring-1 ring-[var(--section-border)]"><Icon size={18} /></div><div><div className="flex items-center gap-2"><h3 className="text-sm font-semibold">{name}</h3><span className="text-[10px] text-[var(--section-muted)]">0{index + 1}</span></div><p className="mt-1 text-[13px] leading-5 text-[var(--section-muted)]">{text}</p></div><Check size={15} className="ml-auto mt-1 hidden shrink-0 text-emerald-500 sm:block" /></div>)}</div>
      </div>
    </section>
  );
}
