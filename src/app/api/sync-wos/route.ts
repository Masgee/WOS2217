import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { isAdmin, unauthorized } from "@/lib/api";
import { clearWosCache } from "@/lib/cache";
import { syncStateFromWosApi } from "@/lib/sync-wos";

export const dynamic = "force-dynamic";

async function isAuthorized(req: Request): Promise<boolean> {
  if (await isAdmin(req)) return true;
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && req.headers.get("authorization") === `Bearer ${cronSecret}`) return true;
  return false;
}

/** POST or GET /api/sync-wos — Syncs State 2217 stats, Top 5 alliances & SvS history from WhiteoutStats.com. */
export async function POST(req: Request) {
  if (!(await isAuthorized(req))) return unauthorized();
  try {
    const result = await syncStateFromWosApi(2217);
    clearWosCache();
    revalidateTag("wos-data");
    revalidatePath("/");
    revalidatePath("/alliances");
    revalidatePath("/hall-of-fame");
    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Sync failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  return POST(req);
}
