async function getOverview() {
  const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL ?? ""}/api/overview`, {
    cache: "no-store",
  }).catch(() => null);

  if (!res) return null;
  return (await res.json()) as any;
}

export default async function Home() {
  const data = await getOverview();

  return (
    <main className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-semibold">Polymarket Copytrader Dashboard (v1)</h1>
      <p className="text-sm text-gray-600 mt-1">Paper-only. Not financial advice.</p>

      {!data?.ok ? (
        <div className="mt-6 rounded border p-4">
          <div className="font-medium">No overview data yet</div>
          <div className="text-sm text-gray-600 mt-1">
            Make sure the dashboard is running and PUBLIC_READ_ONLY=1 (local only), then ingest data.
          </div>
          <pre className="text-xs mt-3 whitespace-pre-wrap">{JSON.stringify(data, null, 2)}</pre>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <Card title="Are we profitable on paper?">
            <div className="text-3xl font-semibold">${data.totalUnrealizedPnl.toFixed(2)}</div>
            <div className="text-xs text-gray-600">Unrealized PnL (open positions)</div>
          </Card>
          <Card title="Which wallets are worth copying?">
            <div className="text-3xl font-semibold">{data.trackedWallets}</div>
            <div className="text-xs text-gray-600">Tracked wallets</div>
          </Card>
          <Card title="What did the bot learn today?">
            <div className="text-lg">Ruleset v{data.activeRuleVersion ?? "?"}</div>
            <div className="text-xs text-gray-600">(Rules + learning page coming next)</div>
          </Card>
          <Card title="Open paper positions">
            <div className="text-3xl font-semibold">{data.openPaperTrades}</div>
          </Card>
        </div>
      )}
    </main>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded border p-4 bg-white">
      <div className="text-sm font-medium text-gray-700">{title}</div>
      <div className="mt-3">{children}</div>
    </div>
  );
}
