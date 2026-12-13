"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Bug, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";

const links = [
  ["About", "#about"],
  ["Features", "#features"],
  ["How it works", "#how-it-works"],
  ["Contact", "#contact"],
];

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuPresent, setMenuPresent] = useState(false);
  const closeTimer = useRef<number | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  function openMenu() {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    setMenuPresent(true);
    window.requestAnimationFrame(() => setMobileOpen(true));
  }

  function closeMenu() {
    setMobileOpen(false);
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => setMenuPresent(false), 220);
  }

  useEffect(() => {
    if (!mobileOpen) return;
    const oldOverflow = document.body.style.overflow;
    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeMenu();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = oldOverflow;
      window.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [mobileOpen]);

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-[var(--border)] bg-[var(--background)]/95 text-[var(--foreground)] backdrop-blur-xl">
        <nav aria-label="Main navigation" className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between gap-4 px-4 sm:h-[76px] sm:px-8">
          <Link href="#home" className="flex shrink-0 items-center gap-2.5" aria-label="BugTrack AI home">
            <span className="grid size-9 place-items-center rounded-xl bg-[var(--brand)] text-[#15200e]"><Bug size={19} strokeWidth={2.4} /></span>
            <span className="text-[17px] font-semibold tracking-tight">bugtrack<span className="text-[var(--brand-strong)]">.ai</span></span>
          </Link>
          <div className="hidden items-center gap-7 md:flex">
            {links.map(([label, href]) => <a key={label} href={href} className="text-[13px] text-[var(--muted-foreground)] transition hover:text-[var(--brand-strong)]">{label}</a>)}
          </div>
          <div className="hidden items-center gap-4 md:flex">
            <Link href="/login" className="inline-flex min-h-10 items-center text-[13px] text-[var(--foreground)] transition hover:text-[var(--brand-strong)]">Login</Link>
            <Link href="/signup" className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[var(--brand)] px-4 text-[13px] font-semibold text-[#15200e] transition hover:bg-[var(--brand-accent)]">Get started <ArrowUpRight size={15} /></Link>
            <ThemeToggle />
          </div>
          <button ref={triggerRef} type="button" aria-label="Open navigation menu" aria-controls="mobile-navigation" aria-expanded={mobileOpen} onClick={openMenu} className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--border)] text-[var(--foreground)] transition hover:bg-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-strong)] md:hidden"><Menu size={20} /></button>
        </nav>
      </header>
      {menuPresent && <div className={`fixed inset-0 z-[60] md:hidden ${mobileOpen ? "pointer-events-auto" : "pointer-events-none"}`} aria-hidden={!mobileOpen}>
        <button type="button" aria-label="Close navigation menu" tabIndex={mobileOpen ? 0 : -1} onClick={closeMenu} className={`absolute inset-0 bg-slate-950/50 transition-opacity duration-200 ${mobileOpen ? "opacity-100" : "opacity-0"}`} />
        <aside id="mobile-navigation" role="dialog" aria-modal="true" aria-label="Mobile navigation" inert={!mobileOpen} className={`absolute inset-y-0 right-0 flex w-[min(88vw,360px)] flex-col border-l border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] shadow-2xl transition-transform duration-200 ease-out ${mobileOpen ? "translate-x-0" : "translate-x-full"}`}>
          <div className="flex min-h-[76px] items-center justify-between border-b border-[var(--border)] px-5">
            <Link href="#home" onClick={closeMenu} className="flex items-center gap-2.5" aria-label="BugTrack AI home"><span className="grid size-9 place-items-center rounded-xl bg-[var(--brand)] text-[#15200e]"><Bug size={19} /></span><span className="text-base font-semibold">bugtrack<span className="text-[var(--brand-strong)]">.ai</span></span></Link>
            <button ref={closeRef} type="button" onClick={closeMenu} aria-label="Close menu" className="grid size-11 place-items-center rounded-xl border border-[var(--border)] transition hover:bg-[var(--muted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-strong)]"><X size={19} /></button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-6">
            <p className="px-3 text-[10px] font-semibold uppercase tracking-[.16em] text-[var(--muted-foreground)]">Explore</p>
            <nav aria-label="Mobile page links" className="mt-3 space-y-1">
              {links.map(([label, href], index) => <a key={label} href={href} onClick={closeMenu} className="flex min-h-12 items-center gap-3 rounded-xl px-3 text-[15px] font-medium transition hover:bg-[var(--muted)] focus-visible:outline-2 focus-visible:outline-[var(--brand-strong)]"><span className="w-6 text-[10px] font-medium text-[var(--muted-foreground)]">0{index + 1}</span>{label}</a>)}
            </nav>
            <div className="my-6 border-t border-[var(--border)]" />
            <div className="flex min-h-12 items-center justify-between rounded-xl bg-[var(--muted)] px-3"><span className="text-sm font-medium">Appearance</span><ThemeToggle /></div>
          </div>
          <div className="grid grid-cols-2 gap-3 border-t border-[var(--border)] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <Link href="/login" onClick={closeMenu} className="inline-flex min-h-12 items-center justify-center rounded-xl border border-[var(--border)] px-4 text-sm font-semibold transition hover:bg-[var(--muted)]">Login</Link>
            <Link href="/signup" onClick={closeMenu} className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-xl bg-[var(--brand)] px-3 text-sm font-semibold text-[#15200e] transition hover:bg-[var(--brand-accent)]">Get started <ArrowUpRight size={15} /></Link>
          </div>
        </aside>
      </div>}
    </>
  );
}
