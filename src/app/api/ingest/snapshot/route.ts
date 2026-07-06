import { prisma } from "@/lib/db";
import { requireIngestAuth } from "@/lib/auth";
import { z } from "zod";

// Minimal v1 ingest: upsert WalletProfiles + insert ObservedTrades/Decisions/PaperTrades.
// Idempotency: caller should avoid re-sending duplicates; server also guards via unique keys.

const WalletProfile = z.object({
  address: z.string(),
  label: z.string().nullable().optional(),
  sourceRank: z.number().nullable().optional(),
  status: z.string(),
  roi30d: z.number().nullable().optional(),
  consistencyScore: z.number().nullable().optional(),
  copyabilityScore: z.number().nullable().optional(),
  oneHitWonderPenalty: z.number().nullable().optional(),
  globalScore: z.number().nullable().optional(),
  bestCategory: z.string().nullable().optional(),
  categoryStrengthsJson: z.string(),
  averageTradeSize: z.number().nullable().optional(),
  tradeCount30d: z.number().nullable().optional(),
  resolvedTradeCount30d: z.number().nullable().optional(),
  winRate30d: z.number().nullable().optional(),
  averageLiquidity: z.number().nullable().optional(),
  averageSpread: z.number().nullable().optional(),
  averageEntryTiming: z.number().nullable().optional(),
  copyabilityNotes: z.string(),
  riskNotes: z.string(),
  lastScannedAt: z.string().nullable().optional(),
  createdAt: z.string().optional(),
  updatedAt: z.string().optional(),
});

const ObservedTrade = z.object({
  id: z.string(),
  walletAddress: z.string(),
  marketId: z.string(),
  conditionId: z.string().nullable().optional(),
  marketQuestion: z.string(),
  marketCategory: z.string().nullable().optional(),
  outcome: z.string().nullable().optional(),
  side: z.string(),
  walletEntryPrice: z.number().nullable().optional(),
  detectedPrice: z.number().nullable().optional(),
  size: z.number().nullable().optional(),
  timestamp: z.string(),
  rawTradeJson: z.string(),
  createdAt: z.string().optional(),
});

const DecisionJournal = z.object({
  id: z.string(),
  observedTradeId: z.string(),
  walletAddress: z.string(),
  marketId: z.string(),
  decision: z.string(),
  copyScore: z.number(),
  confidence: z.number(),
  reasonsJson: z.string(),
  risksJson: z.string(),
  walletQualityScore: z.number(),
  roiScore: z.number(),
  consistencyScore: z.number(),
  copyabilityScore: z.number(),
  categoryFitScore: z.number(),
  entryTimingScore: z.number(),
  spreadScore: z.number(),
  liquidityScore: z.number(),
  thesisScore: z.number(),
  simulatedPositionSize: z.number().nullable().optional(),
  createdAt: z.string().optional(),
});

const PaperTrade = z.object({
  id: z.string(),
  decisionJournalId: z.string(),
  walletAddress: z.string(),
  marketId: z.string(),
  outcome: z.string().nullable().optional(),
  side: z.string(),
  entryPrice: z.number(),
  currentPrice: z.number().nullable().optional(),
  simulatedPositionSize: z.number(),
  unrealizedPnl: z.number().nullable().optional(),
  realizedPnl: z.number().nullable().optional(),
  status: z.string(),
  openedAt: z.string(),
  closedAt: z.string().nullable().optional(),
  resolvedAt: z.string().nullable().optional(),
});

const Payload = z.object({
  wallets: z.array(WalletProfile).optional().default([]),
  observedTrades: z.array(ObservedTrade).optional().default([]),
  decisions: z.array(DecisionJournal).optional().default([]),
  paperTrades: z.array(PaperTrade).optional().default([]),
});

export async function POST(req: Request) {
  try {
    requireIngestAuth(req);
    const payload = Payload.parse(await req.json());

    for (const w of payload.wallets) {
      await prisma.walletProfile.upsert({
        where: { address: w.address },
        create: {
          address: w.address,
          label: w.label ?? null,
          sourceRank: w.sourceRank ?? null,
          status: w.status,
          roi30d: w.roi30d ?? null,
          consistencyScore: w.consistencyScore ?? null,
          copyabilityScore: w.copyabilityScore ?? null,
          oneHitWonderPenalty: w.oneHitWonderPenalty ?? null,
          globalScore: w.globalScore ?? null,
          bestCategory: w.bestCategory ?? null,
          categoryStrengthsJson: w.categoryStrengthsJson,
          averageTradeSize: w.averageTradeSize ?? null,
          tradeCount30d: w.tradeCount30d ?? null,
          resolvedTradeCount30d: w.resolvedTradeCount30d ?? null,
          winRate30d: w.winRate30d ?? null,
          averageLiquidity: w.averageLiquidity ?? null,
          averageSpread: w.averageSpread ?? null,
          averageEntryTiming: w.averageEntryTiming ?? null,
          copyabilityNotes: w.copyabilityNotes,
          riskNotes: w.riskNotes,
          lastScannedAt: w.lastScannedAt ? new Date(w.lastScannedAt) : null,
        },
        update: {
          label: w.label ?? undefined,
          sourceRank: w.sourceRank ?? undefined,
          status: w.status,
          roi30d: w.roi30d ?? undefined,
          consistencyScore: w.consistencyScore ?? undefined,
          copyabilityScore: w.copyabilityScore ?? undefined,
          oneHitWonderPenalty: w.oneHitWonderPenalty ?? undefined,
          globalScore: w.globalScore ?? undefined,
          bestCategory: w.bestCategory ?? undefined,
          categoryStrengthsJson: w.categoryStrengthsJson,
          averageTradeSize: w.averageTradeSize ?? undefined,
          tradeCount30d: w.tradeCount30d ?? undefined,
          resolvedTradeCount30d: w.resolvedTradeCount30d ?? undefined,
          winRate30d: w.winRate30d ?? undefined,
          averageLiquidity: w.averageLiquidity ?? undefined,
          averageSpread: w.averageSpread ?? undefined,
          averageEntryTiming: w.averageEntryTiming ?? undefined,
          copyabilityNotes: w.copyabilityNotes,
          riskNotes: w.riskNotes,
          lastScannedAt: w.lastScannedAt ? new Date(w.lastScannedAt) : undefined,
        },
      });
    }

    for (const t of payload.observedTrades) {
      const exists = await prisma.observedTrade.findUnique({ where: { id: t.id } });
      if (exists) continue;
      await prisma.observedTrade.create({
        data: {
          id: t.id,
          walletAddress: t.walletAddress,
          marketId: t.marketId,
          conditionId: t.conditionId ?? null,
          marketQuestion: t.marketQuestion,
          marketCategory: t.marketCategory ?? null,
          outcome: t.outcome ?? null,
          side: t.side,
          walletEntryPrice: t.walletEntryPrice ?? null,
          detectedPrice: t.detectedPrice ?? null,
          size: t.size ?? null,
          timestamp: new Date(t.timestamp),
          rawTradeJson: t.rawTradeJson,
        },
      });
    }

    for (const d of payload.decisions) {
      const exists = await prisma.decisionJournal.findUnique({ where: { id: d.id } });
      if (exists) continue;
      await prisma.decisionJournal.create({
        data: {
          id: d.id,
          observedTradeId: d.observedTradeId,
          walletAddress: d.walletAddress,
          marketId: d.marketId,
          decision: d.decision,
          copyScore: d.copyScore,
          confidence: d.confidence,
          reasonsJson: d.reasonsJson,
          risksJson: d.risksJson,
          walletQualityScore: d.walletQualityScore,
          roiScore: d.roiScore,
          consistencyScore: d.consistencyScore,
          copyabilityScore: d.copyabilityScore,
          categoryFitScore: d.categoryFitScore,
          entryTimingScore: d.entryTimingScore,
          spreadScore: d.spreadScore,
          liquidityScore: d.liquidityScore,
          thesisScore: d.thesisScore,
          simulatedPositionSize: d.simulatedPositionSize ?? null,
        },
      });
    }

    for (const p of payload.paperTrades) {
      const exists = await prisma.paperTrade.findUnique({ where: { id: p.id } });
      if (exists) continue;
      await prisma.paperTrade.create({
        data: {
          id: p.id,
          decisionJournalId: p.decisionJournalId,
          walletAddress: p.walletAddress,
          marketId: p.marketId,
          outcome: p.outcome ?? null,
          side: p.side,
          entryPrice: p.entryPrice,
          currentPrice: p.currentPrice ?? null,
          simulatedPositionSize: p.simulatedPositionSize,
          unrealizedPnl: p.unrealizedPnl ?? null,
          realizedPnl: p.realizedPnl ?? null,
          status: p.status,
          openedAt: new Date(p.openedAt),
          closedAt: p.closedAt ? new Date(p.closedAt) : null,
          resolvedAt: p.resolvedAt ? new Date(p.resolvedAt) : null,
        },
      });
    }

    return Response.json({ ok: true });
  } catch (e: any) {
    return Response.json({ ok: false, error: e?.message ?? String(e) }, { status: 400 });
  }
}
