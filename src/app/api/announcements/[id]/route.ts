import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, isAdmin, unauthorized } from "@/lib/api";

const patchSchema = z.object({
  pinned: z.boolean().optional(),
  title: z.string().min(3).max(120).optional(),
  body: z.string().min(3).max(5000).optional(),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return unauthorized();
  const id = Number((await params).id);
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error);
  const updated = await prisma.announcement.update({ where: { id }, data: parsed.data });
  revalidateTag("wos-data");
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return unauthorized();
  const id = Number((await params).id);
  await prisma.announcement.delete({ where: { id } });
  revalidateTag("wos-data");
  return NextResponse.json({ ok: true });
}
