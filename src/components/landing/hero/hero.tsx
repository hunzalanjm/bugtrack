import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Check, Sparkles } from "lucide-react";
import { WorkspacePreview } from "./workspace-preview";

export function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-[var(--section-contrast)] text-[var(--section-contrast-text)]">
      <div aria-hidden="true" className="pointer-events-none absolute -right-36 top-4 size-[560px] rounded-full bg-lime-500/10 blur-[120px]" />
      <div aria-hidden="true" className="pointer-events-none absolute left-[24%] top-[410px] size-[300px] rounded-full bg-lime-400/10 blur-[100px]" />
      <div className="relative mx-auto grid max-w-[1240px] items-center gap-12 px-5 pb-20 pt-14 sm:px-8 sm:pb-24 sm:pt-16 lg:grid-cols-[.88fr_1.12fr] lg:gap-12 lg:pb-28 lg:pt-[92px]">
        <div className="relative z-10 max-w-[560px]">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[var(--section-border)] bg-[var(--section-surface)] px-3.5 py-2 text-[11px] font-medium tracking-wide text-[var(--section-contrast-text)]"><Sparkles size={14} className="text-[var(--brand-strong)]" /> A clearer way to build software</div>
          <h1 className="text-[clamp(42px,5.1vw,68px)] leading-[1.06] font-semibold tracking-[-0.055em]">Build smarter.<br />Test better.<br /><span className="text-[var(--brand-strong)]">Track everything.</span></h1>
          <p className="mt-6 max-w-[480px] text-[16px] leading-7 text-[var(--section-muted)]">BugTrack AI brings development, testing and collaborative bug tracking into one shared workflow.</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/signup" className="inline-flex h-12 items-center gap-2 rounded-lg bg-[var(--brand)] px-5 text-sm font-semibold text-[#15200e] transition hover:bg-[var(--brand-accent)]">Get started <ArrowUpRight size={16} /></Link>
            <a href="#features" className="inline-flex h-12 items-center gap-2 rounded-lg border border-[var(--section-border)] px-5 text-sm font-medium text-[var(--section-contrast-text)] transition hover:border-[var(--brand-strong)] hover:bg-[var(--section-surface-muted)]">Explore features <ArrowRight size={15} /></a>
          </div>
          <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-[var(--section-muted)]">
            <span className="inline-flex items-center gap-2"><Check size={14} className="text-[var(--brand-strong)]" /> One connected workflow</span>
            <span className="inline-flex items-center gap-2"><Check size={14} className="text-[var(--brand-strong)]" /> Workspace access is approval-based</span>
          </div>
        </div>
        <div className="min-w-0 lg:translate-x-3"><WorkspacePreview /></div>
      </div>
      <a href="#about" aria-label="Scroll to learn more" className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 text-[var(--section-muted)] transition hover:text-[var(--brand-strong)] lg:block"><ArrowDown size={16} /></a>
    </section>
  );
}
