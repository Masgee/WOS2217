import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { autoTranslateContent } from "@/lib/translate";
import { badRequest, isAdmin, unauthorized } from "@/lib/api";

const translateReqSchema = z.object({
  model: z.enum(["announcement", "rule", "guide"]),
  id: z.number().int().positive(),
});

/**
 * POST /api/translate — Admin-only.
 * Translates an existing Announcement, Rule, or Guide into ID, KO, TR, ZH
 * using GEMINI_API_KEY and stores the result in its `translations` column.
 */
export async function POST(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  if (!process.env.GEMINI_API_KEY) {
    return NextResponse.json({ error: "GEMINI_API_KEY is not configured." }, { status: 503 });
  }

  const parsed = translateReqSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error);

  const { model, id } = parsed.data;
  if (model === "announcement") {
    const row = await prisma.announcement.findUnique({ where: { id } });
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const translations = await autoTranslateContent({ title: row.title, body: row.body });
    const updated = await prisma.announcement.update({
      where: { id },
      data: { translations: translations as Prisma.InputJsonValue },
    });
    return NextResponse.json(updated);
  }

  if (model === "rule") {
    const row = await prisma.rule.findUnique({ where: { id } });
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const translations = await autoTranslateContent({ title: row.title, body: row.body });
    const updated = await prisma.rule.update({
      where: { id },
      data: { translations: translations as Prisma.InputJsonValue },
    });
    return NextResponse.json(updated);
  }

  const row = await prisma.guide.findUnique({ where: { id } });
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const translations = await autoTranslateContent({ title: row.title, summary: row.summary, content: row.content });
  const updated = await prisma.guide.update({
    where: { id },
    data: { translations: translations as Prisma.InputJsonValue },
  });
  return NextResponse.json(updated);
}
