export function requireIngestAuth(req: Request) {
  const token = process.env.INGEST_TOKEN || "";
  if (!token) throw new Error("INGEST_TOKEN not configured");

  const auth = req.headers.get("authorization") || "";
  const ok = auth === `Bearer ${token}`;
  if (!ok) throw new Error("Unauthorized");
}

export function allowPublicRead() {
  return process.env.PUBLIC_READ_ONLY === "1";
}
