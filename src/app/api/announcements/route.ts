import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { announcementSchema } from "@/lib/validation";
import { autoTranslateContent } from "@/lib/translate";
import { sendDiscordWebhook } from "@/lib/discord";
import { badRequest, isAdmin, unauthorized } from "@/lib/api";

export async function GET() {
  const items = await prisma.announcement.findMany({ orderBy: [{ pinned: "desc" }, { createdAt: "desc" }] });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const payload = await req.json();
  const parsed = announcementSchema.safeParse(payload);
  if (!parsed.success) return badRequest(parsed.error);

  const translations =
    payload.translations ??
    (await autoTranslateContent({ title: parsed.data.title, body: parsed.data.body }));

  const item = await prisma.announcement.create({
    data: {
      ...parsed.data,
      translations: Object.keys(translations).length ? (translations as Prisma.InputJsonValue) : undefined,
    },
  });

  if (payload.notifyDiscord !== false) {
    await sendDiscordWebhook({
      title: `📢 ${item.title}`,
      description: item.body,
      color: item.level === "svs" ? 0xff7a3d : item.level === "important" ? 0xffc857 : 0x5ec8ff,
      fields: [
        { name: "Level", value: item.level.toUpperCase(), inline: true },
        ...(item.author ? [{ name: "By", value: item.author, inline: true }] : []),
      ],
    });
  }

  revalidateTag("wos-data");
  return NextResponse.json(item, { status: 201 });
}
