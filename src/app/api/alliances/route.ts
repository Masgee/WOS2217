import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { allianceSchema } from "@/lib/validation";
import { badRequest, isAdmin, unauthorized } from "@/lib/api";

export async function GET() {
  const items = await prisma.alliance.findMany({ orderBy: [{ rank: "asc" }, { powerM: "desc" }] });
  return NextResponse.json(items);
}

export async function POST(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const parsed = allianceSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error);
  const item = await prisma.alliance.upsert({
    where: { tag: parsed.data.tag },
    update: parsed.data,
    create: parsed.data,
  });
  revalidateTag("wos-data");
  return NextResponse.json(item, { status: 201 });
}
