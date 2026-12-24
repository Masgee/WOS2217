import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getUpcomingEvents } from "@/lib/queries";
import { eventSchema } from "@/lib/validation";
import { badRequest, isAdmin, unauthorized } from "@/lib/api";

/** GET /api/events — upcoming occurrences (recurring events rolled forward). */
export async function GET() {
  return NextResponse.json(await getUpcomingEvents());
}

export async function POST(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const parsed = eventSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error);
  const item = await prisma.event.create({ data: parsed.data });
  revalidateTag("wos-data");
  return NextResponse.json(item, { status: 201 });
}
