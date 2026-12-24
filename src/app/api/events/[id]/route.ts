import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { isAdmin, unauthorized } from "@/lib/api";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin(req))) return unauthorized();
  const id = Number((await params).id);
  await prisma.event.delete({ where: { id } });
  revalidateTag("wos-data");
  return NextResponse.json({ ok: true });
}
