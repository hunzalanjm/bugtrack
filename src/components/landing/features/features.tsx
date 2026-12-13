import { Bot, Bug, Code2, GitBranch, Layers3, LockKeyhole, ListChecks, UsersRound } from "lucide-react";

const features = [
  { icon: Bot, title: "AI-powered development", text: "OpenHands AI Agent can assist developers with code generation and modifications." },
  { icon: Bug, title: "Intelligent bug tracking", text: "Report, assign and follow software bugs through to resolution." },
  { icon: ListChecks, title: "Automated testing", text: "A planned workflow for Playwright and Vitest testing support." },
  { icon: UsersRound, title: "Collaborative workspace", text: "Purposeful workspaces for administrators, testers and developers." },
  { icon: Code2, title: "Integrated code editor", text: "Monaco Editor brings a familiar editing experience into the workflow." },
  { icon: LockKeyhole, title: "Isolated execution", text: "E2B provides isolated environments for secure code execution." },
  { icon: Layers3, title: "Project management", text: "Keep projects, tasks and submissions organized and visible." },
  { icon: GitBranch, title: "GitHub workflow", text: "An administrator-controlled path for publishing approved code." },
];

export function Features() {
  return (
    <section id="features" className="bg-[var(--section-contrast)] py-24 text-[var(--section-contrast-text)] sm:py-28">
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        <div className="mx-auto mb-12 max-w-[620px] text-center"><p className="mb-4 text-[11px] font-semibold uppercase tracking-[.18em] text-[var(--brand-strong)]">A calmer way to ship</p><h2 className="text-4xl font-semibold tracking-[-.045em] sm:text-[46px]">Workspace tools available today</h2><p className="mt-5 text-[15px] leading-7 text-[var(--section-muted)]">Projects, assignments, submissions, testing records, bugs and project files are connected to the shared workspace.</p></div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{features.map(({ icon: Icon, title, text }, index) => <article key={title} className="group min-h-[204px] rounded-xl border border-[var(--section-border)] bg-[var(--section-surface)] p-5 transition duration-200 hover:-translate-y-1 hover:border-[var(--brand-strong)] hover:shadow-lg"><div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-foreground)] transition group-hover:bg-[var(--brand)] group-hover:text-[#15200e]"><Icon size={18} /></span><span className="text-[10px] font-medium text-[var(--section-muted)]">0{index + 1}</span></div><h3 className="mt-5 text-[15px] font-semibold">{title}</h3><p className="mt-2 text-[12px] leading-5 text-[var(--section-muted)]">{text}</p></article>)}</div>
      </div>
    </section>
  );
}
