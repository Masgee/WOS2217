import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, isAdmin, unauthorized } from "@/lib/api";

const patchSchema = z.object({
  status: z.enum(["pending", "reviewing", "accepted", "rejected"]),
});

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return unauthorized();
  const id = Number((await params).id);
  const parsed = patchSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error);
  const updated = await prisma.transferApplication.update({ where: { id }, data: parsed.data });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return unauthorized();
  const id = Number((await params).id);
  await prisma.transferApplication.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
