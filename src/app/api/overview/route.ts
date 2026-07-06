import { prisma } from "@/lib/db";
import { allowPublicRead } from "@/lib/auth";

export async function GET(req: Request) {
  if (!allowPublicRead()) {
    return Response.json({ ok: false, error: "PUBLIC_READ_ONLY disabled" }, { status: 403 });
  }

  const openPaperTrades = await prisma.paperTrade.count({ where: { status: "open" } });
  const totalUnrealized = await prisma.paperTrade.aggregate({
    where: { status: "open" },
    _sum: { unrealizedPnl: true },
  });

  const trackedWallets = await prisma.walletProfile.count({ where: { status: "track" } });
  const latestRules = await prisma.ruleSet.findFirst({ where: { active: true }, orderBy: [{ version: "desc" }] });

  return Response.json({
    ok: true,
    openPaperTrades,
    totalUnrealizedPnl: totalUnrealized._sum.unrealizedPnl ?? 0,
    trackedWallets,
    activeRuleVersion: latestRules?.version ?? null,
  });
}
