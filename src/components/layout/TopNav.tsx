"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderKanban, PenTool, Cpu } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import { cn } from "@/components/ui/cn";

export function TopNav() {
  const pathname = usePathname();
  const isDashboard = pathname === "/";
  const isEditor = pathname.startsWith("/editor");

  return (
    <header className="sticky top-0 z-30 h-14 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5 group">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface-muted)] text-[var(--accent)] transition-colors group-hover:border-[var(--accent)]">
              <svg
                width="16"
                height="16"
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 2.5H11L14.5 6V15.5H4V2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M11 2.5V6H14.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
                <path
                  d="M6.5 9.25H12M6.5 12H10.2"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
            <div className="flex flex-col leading-none">
              <span className="text-sm font-bold tracking-tight text-[var(--text-primary)]">
                ResumeCraft <span className="text-[var(--accent)]">AI</span>
              </span>
              <span className="text-[10px] text-[var(--text-muted)] mt-0.5 hidden sm:inline">
                Atelier Studio • A4 & Portfolio
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Основная навигация">
            <Link
              href="/"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors",
                isDashboard
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]",
              )}
            >
              <FolderKanban className="h-4 w-4" />
              <span>Проекты</span>
            </Link>
            <Link
              href="/editor/demo-frontend-base"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors",
                isEditor
                  ? "bg-[var(--accent-soft)] text-[var(--accent)]"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]",
              )}
            >
              <PenTool className="h-4 w-4" />
              <span>Редактор A4</span>
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <div
            className="hidden md:inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-1 text-[11px] font-medium text-[var(--text-secondary)]"
            title="Серверный AI-маршрутизатор: основной Gemini Hydrogen, резервный Groq"
          >
            <Cpu className="h-3.5 w-3.5 text-[var(--accent)]" />
            <span>Gemini Hydrogen + Groq</span>
          </div>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
