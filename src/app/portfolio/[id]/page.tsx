import { PortfolioBuilder } from "@/components/portfolio/PortfolioBuilder";

export default async function PortfolioPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PortfolioBuilder projectId={id} />;
}
