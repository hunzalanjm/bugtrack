"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  Activity, Bot, Check, Circle, Code2, FileCode2,
  Folder, FolderOpen, GitBranch, Search, ShieldCheck, Sparkles, Terminal,
} from "lucide-react";

type PreviewEntry = {
  id: string;
  label: string;
  path: string;
  kind: "folder" | "file";
  language: string;
  code: string;
  depth?: number;
};

const entries: PreviewEntry[] = [
  {
    id: "src",
    label: "src",
    path: "src/app/dashboard/page.tsx",
    kind: "folder",
    language: "typescript",
    code: `import { DashboardOverview } from "@/components/dashboard";\n\nexport default function DashboardPage() {\n  return (\n    <main className="dashboard-shell">\n      <DashboardOverview />\n    </main>\n  );\n}`,
  },
  {
    id: "components",
    label: "components",
    path: "src/components/dashboard/dashboard-overview.tsx",
    kind: "folder",
    language: "typescript",
    code: `type ProjectSummary = {\n  name: string;\n  openTasks: number;\n};\n\nexport function ProjectCard({ project }: Props) {\n  return <article>{project.name}</article>;\n}`,
  },
  {
    id: "dashboard",
    label: "dashboard.tsx",
    path: "src/components/dashboard/dashboard.tsx",
    kind: "file",
    language: "typescript",
    depth: 1,
    code: `import { ProjectCard } from "./project-card";\n\ntype DashboardProps = { projects: Project[] };\n\nexport function Dashboard({ projects }: DashboardProps) {\n  return (\n    <section aria-label="Projects">\n      {projects.map((project) => (\n        <ProjectCard key={project.id} project={project} />\n      ))}\n    </section>\n  );\n}`,
  },
  {
    id: "tests",
    label: "tests",
    path: "tests/auth/",
    kind: "folder",
    language: "typescript",
    code: `import { test, expect } from "@playwright/test";\n\nexport const authChecks = [\n  "signup creates a pending request",\n  "approved users reach their workspace",\n  "signed-out users return to login",\n];`,
  },
  {
    id: "auth-spec",
    label: "auth.spec.ts",
    path: "tests/e2e/auth.spec.ts",
    kind: "file",
    language: "typescript",
    depth: 1,
    code: `import { test, expect } from "@playwright/test";\n\ntest("pending accounts cannot open a workspace", async ({ page }) => {\n  await page.goto("/dashboard");\n  await expect(page).toHaveURL(/account-pending/);\n});`,
  },
  {
    id: "button",
    label: "Button.tsx",
    path: "src/components/ui/Button.tsx",
    kind: "file",
    language: "typescript",
    depth: 1,
    code: `type ButtonProps = {\n  children: React.ReactNode;\n  disabled?: boolean;\n};\n\nexport function Button({ children, disabled }: ButtonProps) {\n  return (\n    <button disabled={disabled} className="button">\n      {children}\n    </button>\n  );\n}`,
  },
];

function highlightedLine(line: string) {
  const tokenPattern = /(\/\/.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:import|from|export|function|const|return|async|await|test|expect|if|type|new|default)\b|<\/?[\w.]+|\b\d+\b)/g;
  const parts: React.ReactNode[] = [];
  let previous = 0;
  for (const match of line.matchAll(tokenPattern)) {
    const token = match[0];
    const start = match.index ?? 0;
    if (start > previous) parts.push(line.slice(previous, start));
    const style = token.startsWith("//")
      ? "text-slate-500 italic"
      : /^["'`]/.test(token)
        ? "text-emerald-300"
        : token.startsWith("<")
          ? "text-lime-300"
          : /^\d+$/.test(token)
            ? "text-amber-200"
            : "text-fuchsia-300";
    parts.push(<span key={`${start}-${token}`} className={style}>{token}</span>);
    previous = start + token.length;
  }
  if (previous < line.length) parts.push(line.slice(previous));
  return parts;
}

export function WorkspacePreview() {
  const [selectedId, setSelectedId] = useState("button");
  const [visible, setVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [animation, setAnimation] = useState({ id: "", count: 0 });
  const previewRef = useRef<HTMLDivElement>(null);
  const selected = useMemo(() => entries.find((entry) => entry.id === selectedId) ?? entries[0], [selectedId]);
  const lines = useMemo(() => selected.code.split("\n"), [selected.code]);
  const revealedLines = animation.id === selected.id ? animation.count : 0;

  useEffect(() => {
    const element = previewRef.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.12 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (!visible) return;
    if (reducedMotion) {
      const timer = window.setTimeout(() => setAnimation({ id: selected.id, count: lines.length }), 0);
      return () => window.clearTimeout(timer);
    }
    let current = 0;
    const timer = window.setInterval(() => {
      current += 1;
      setAnimation({ id: selected.id, count: current });
      if (current >= lines.length) window.clearInterval(timer);
    }, 115);
    return () => window.clearInterval(timer);
  }, [lines, reducedMotion, selected.id, visible]);

  const selectEntry = (id: string) => setSelectedId(id);

  return (
    <div ref={previewRef} className="relative min-w-0" aria-label="Interactive workspace preview">
      <div className="absolute -inset-6 rounded-[32px] bg-lime-500/[0.08] blur-2xl" aria-hidden="true" />
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#0d1726] text-slate-200 shadow-[0_32px_100px_-35px_rgba(0,0,0,.8)]">
        <div className="flex h-12 items-center justify-between gap-3 border-b border-white/[0.08] px-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2"><span className="size-2.5 shrink-0 rounded-full bg-[#ff6c62]" /><span className="size-2.5 shrink-0 rounded-full bg-[#f7c75f]" /><span className="size-2.5 shrink-0 rounded-full bg-[#53cf92]" /><span className="ml-1 truncate text-[10px] text-slate-300 sm:ml-2 sm:text-[11px]">BugTrack workspace</span></div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/[0.08] px-2 py-1 text-[9px] font-medium text-emerald-200"><Circle size={6} className="fill-emerald-300" /> Preview</span>
        </div>
        <div className="grid min-h-[330px] sm:min-h-[390px] sm:grid-cols-[145px_minmax(0,1fr)]">
          <aside className="hidden border-r border-white/[0.07] p-3 sm:block" aria-label="Preview file explorer">
            <div className="mb-4 flex items-center gap-2 rounded-md bg-white/[0.05] px-2 py-2 text-[10px] text-slate-300"><Folder size={12} className="text-amber-300" /> Atlas project</div>
            <p className="mb-2 px-2 text-[9px] font-medium uppercase tracking-wider text-slate-400">Explorer</p>
            <div className="space-y-0.5">
              {entries.map((entry) => {
                const active = selected.id === entry.id;
                const EntryIcon = entry.kind === "folder" ? (active ? FolderOpen : Folder) : FileCode2;
                return <button key={entry.id} type="button" aria-pressed={active} onClick={() => selectEntry(entry.id)} className={`flex min-h-8 w-full items-center gap-2 rounded-md border-l-2 px-2 text-left text-[10px] transition duration-150 ${entry.depth ? "pl-5" : ""} ${active ? "border-l-lime-300 bg-lime-300/10 text-lime-100" : "border-l-transparent text-slate-300 hover:bg-white/[0.07] hover:text-white"}`}><EntryIcon size={12} className={entry.kind === "folder" ? "shrink-0 text-amber-300" : "shrink-0 text-sky-300"} /><span className="truncate">{entry.label}</span></button>;
              })}
            </div>
            <div className="mt-5 rounded-lg border border-white/[0.08] p-2.5"><div className="flex items-center gap-1.5 text-[9px] text-slate-300"><GitBranch size={11} /> feature/auth-flow</div><div className="mt-2 flex items-center gap-1.5 text-[9px] text-emerald-200"><Check size={11} /> Preview only</div></div>
          </aside>
          <div className="flex min-w-0 flex-col">
            <div className="flex min-h-10 items-center justify-between gap-2 border-b border-white/[0.07] px-3">
              <div className="flex min-w-0 items-center gap-2 text-[10px] text-slate-300"><Code2 size={12} className="shrink-0 text-lime-300" /><span className="truncate">{selected.path}</span></div>
              <span className="hidden shrink-0 items-center gap-1 text-[9px] text-slate-400 sm:inline-flex"><Search size={11} /> {selected.language}</span>
            </div>
            <label className="flex items-center gap-2 border-b border-white/[0.07] px-3 py-2 text-[9px] text-slate-300 sm:hidden">
              <span className="shrink-0 text-slate-400">Preview file</span>
              <select aria-label="Choose preview file" value={selected.id} onChange={(event) => selectEntry(event.target.value)} className="min-w-0 flex-1 rounded-md border border-white/10 bg-[#172337] px-2 py-1.5 text-[10px] text-white outline-none focus-visible:ring-2 focus-visible:ring-lime-300">
                {entries.map((entry) => <option key={entry.id} value={entry.id}>{entry.kind === "folder" ? `${entry.label}/` : entry.label}</option>)}
              </select>
            </label>
            <div key={selected.id} className="min-h-[210px] flex-1 overflow-y-auto p-3 font-mono text-[9px] leading-[1.8] animate-[preview-selection-in_.18s_ease-out] sm:p-4 sm:text-[10px]" aria-label={`${selected.path} sample code`}>
              {lines.slice(0, revealedLines).map((line, index) => <div key={`${selected.id}-${index}`} className="flex min-w-0"><span className="mr-3 w-4 shrink-0 select-none text-right text-slate-500">{index + 1}</span><code className="min-w-0 whitespace-pre-wrap break-words text-slate-200">{highlightedLine(line)}{index === revealedLines - 1 && <span className="ml-0.5 inline-block h-3 w-px translate-y-0.5 bg-lime-300 align-baseline [animation:preview-cursor-blink_1s_steps(2,start)_infinite]" aria-hidden="true" />}</code></div>)}
            </div>
            <div className="grid gap-2 border-t border-white/[0.07] p-3 sm:grid-cols-2 sm:p-4">
              <div className="rounded-lg border border-white/[0.08] bg-[#101e2e] p-3"><div className="mb-2 flex items-center justify-between gap-2 text-[9px] font-medium text-slate-200"><span className="flex items-center gap-1.5"><Bot size={12} className="text-lime-300" /> AI assistant</span><span className="text-slate-400">Concept</span></div><p className="text-[9px] leading-4 text-slate-300">Add an accessible loading state to this button component.</p><div className="mt-2 inline-flex items-center gap-1 text-[9px] text-lime-200"><Sparkles size={10} /> Example suggestion</div></div>
              <div className="rounded-lg border border-white/[0.08] bg-[#101e2e] p-3"><div className="mb-2 flex items-center justify-between text-[9px] font-medium text-slate-200"><span className="flex items-center gap-1.5"><Activity size={12} className="text-emerald-300" /> Test run</span><span className="text-slate-400">Example</span></div><div className="flex items-center gap-1.5 text-[9px] text-emerald-200"><Check size={10} /> Sample result</div><div className="mt-1 text-[9px] text-slate-300">18 checks · illustrative only</div></div>
            </div>
            <div className="flex min-h-8 items-center justify-between gap-2 border-t border-white/[0.07] px-3 py-2 text-[9px] text-slate-300"><span className="flex items-center gap-1.5"><Terminal size={11} /> Preview mode</span><span className="flex items-center gap-1"><ShieldCheck size={11} /> No project files opened</span></div>
          </div>
        </div>
      </div>
      <p className="mt-4 flex flex-wrap items-center justify-center gap-2 text-center text-[10px] text-[var(--section-muted)]"><Circle size={6} className="fill-[var(--brand-strong)] text-[var(--brand-strong)]" /> Interactive sample only; it does not read or change project files.</p>
    </div>
  );
}
