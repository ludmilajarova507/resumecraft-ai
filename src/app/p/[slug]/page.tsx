import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye } from "lucide-react";
import { PortfolioSiteRenderer } from "@/components/templates/portfolio/PortfolioSiteRenderer";
import { getPublishedPortfolioBySlug } from "@/lib/db/portfolio-repo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const record = await getPublishedPortfolioBySlug(slug);
  if (!record) {
    return { title: "Портфолио не найдено — ResumeCraft AI" };
  }

  const name = record.resumeSnapshot.personal.fullName || record.title;
  const role = record.resumeSnapshot.targetRole || "Персональное портфолио";
  const description =
    record.resumeSnapshot.summary.slice(0, 160) || `${name} — ${role}`;

  return {
    title: `${name} — ${role}`,
    description,
    openGraph: {
      title: `${name} — ${role}`,
      description,
      type: "profile",
    },
  };
}

export default async function PublicPortfolioPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const record = await getPublishedPortfolioBySlug(slug, { incrementViews: true });

  if (!record) {
    notFound();
  }

  return (
    <div className="min-h-screen flex flex-col">
      <div className="flex-1">
        <PortfolioSiteRenderer
          resumeData={record.resumeSnapshot}
          config={record.portfolioConfig}
          downloadResumeHref={`/api/portfolio/${record.slug}/pdf`}
        />
      </div>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3 text-xs text-[var(--text-muted)]">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5">
            <Eye className="h-3.5 w-3.5" />
            Просмотров: {record.viewsCount}
          </span>
          <span>
            Создано в{" "}
            <Link href="/" className="font-semibold text-[var(--accent)] hover:underline">
              ResumeCraft AI
            </Link>
          </span>
        </div>
      </footer>
    </div>
  );
}
