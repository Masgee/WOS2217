import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { transferSchema } from "@/lib/validation";
import { sendDiscordWebhook } from "@/lib/discord";
import { badRequest, isAdmin, unauthorized } from "@/lib/api";

/** POST /api/transfer — public. Accepts JSON (JS form) or form-encoded (no-JS fallback). */
export async function POST(req: Request) {
  const isJson = req.headers.get("content-type")?.includes("application/json");
  const raw: Record<string, unknown> = isJson ? await req.json() : Object.fromEntries(await req.formData());

  if (raw.website) return NextResponse.json({ ok: true }, { status: 201 });

  const parsed = transferSchema.safeParse(raw);
  if (!parsed.success) return badRequest(parsed.error);

  const { desiredAlliance, discord, message, ...rest } = parsed.data;
  const created = await prisma.transferApplication.create({
    data: { ...rest, desiredAlliance: desiredAlliance || null, discord: discord || null, message: message || null },
  });

  await sendDiscordWebhook({
    title: `🚀 New Transfer Application: ${created.playerName}`,
    color: 0xff7a3d,
    fields: [
      { name: "Player ID", value: created.playerId, inline: true },
      { name: "Current State", value: `#${created.currentState}`, inline: true },
      { name: "Power", value: `${created.powerM}M`, inline: true },
      { name: "Furnace", value: created.furnaceLevel, inline: true },
      { name: "Preferred Alliance", value: created.desiredAlliance ? `[${created.desiredAlliance}]` : "No preference", inline: true },
      { name: "Discord", value: created.discord ?? "—", inline: true },
      ...(created.message ? [{ name: "Message", value: created.message.slice(0, 500), inline: false }] : []),
    ],
  });

  if (!isJson) return NextResponse.redirect(new URL("/transfer?submitted=1", req.url), 303);
  return NextResponse.json({ ok: true, id: created.id }, { status: 201 });
}

/** GET /api/transfer — admin only. Optional ?status=pending */
export async function GET(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const status = new URL(req.url).searchParams.get("status") ?? undefined;
  const items = await prisma.transferApplication.findMany({ where: status ? { status } : undefined, orderBy: { createdAt: "desc" } });
  return NextResponse.json(items);
}
