import { ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";

export function ApprovalNotice() {
  return (
    <section aria-labelledby="approval-policy-title" className="bg-[var(--section-surface)] px-5 py-10 sm:px-8 sm:py-12">
      <div className="mx-auto flex max-w-[1160px] flex-col gap-5 rounded-2xl border border-[var(--section-border)] bg-[var(--section-surface-muted)] p-5 sm:flex-row sm:items-center sm:gap-6 sm:p-7">
        <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-foreground)]"><ShieldCheck size={22} /></span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[var(--accent-foreground)]">Account approval</p>
          <h2 id="approval-policy-title" className="mt-1 text-lg font-semibold tracking-tight text-[var(--section-contrast-text)]">Workspace access requires Administrator approval.</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--section-muted)]">You can create an account and request an account type. An Administrator reviews that request before you can access project workspaces.</p>
        </div>
        <Link href="/signup" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 self-start rounded-lg border border-[var(--section-border)] bg-[var(--section-surface)] px-4 text-sm font-semibold text-[var(--section-contrast-text)] transition hover:border-[var(--brand-strong)] hover:bg-[var(--accent-soft)] sm:self-center">Create an account <ArrowRight size={15} /></Link>
      </div>
    </section>
  );
}
