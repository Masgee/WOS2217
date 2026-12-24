import { NextResponse } from "next/server";
import { fetchWosPlayer } from "@/lib/wos-stats";

export const dynamic = "force-dynamic";

/**
 * GET /api/player/[id] — Public proxy to verify a Chief ID for the Transfer Form.
 * Keeps WOS_STATS_API_KEY strictly on the server.
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^\d{6,12}$/.test(id)) {
    return NextResponse.json({ error: "Player ID must be 6–12 digits." }, { status: 400 });
  }
  if (!process.env.WOS_STATS_API_KEY) {
    return NextResponse.json({ error: "Lookup service unavailable." }, { status: 503 });
  }

  try {
    const data = await fetchWosPlayer(id);
    const p = data.player;
    if (!p) return NextResponse.json({ error: "Player not found." }, { status: 404 });

    return NextResponse.json({
      chiefId: String(p.chief_id ?? id),
      nickName: p.nick_name ?? "",
      state: p.kid ?? null,
      powerM: p.power ? Math.round((p.power / 1e6) * 10) / 10 : null,
      furnaceLevel: p.furnace_level != null ? String(p.furnace_level) : "",
      alliance: p.alliance?.abbr ?? null,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Lookup failed";
    const status = msg.includes("(404)") ? 404 : 502;
    return NextResponse.json({ error: status === 404 ? "Player not found." : "Could not verify player ID." }, { status });
  }
}
