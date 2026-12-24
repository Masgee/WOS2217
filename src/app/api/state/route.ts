import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { badRequest, isAdmin, unauthorized } from "@/lib/api";

const statePatchSchema = z.object({
  president: z.string().max(40).optional().nullable(),
  presidentTag: z.string().max(10).optional().nullable(),
  motto: z.string().max(200).optional().nullable(),
  discordUrl: z.string().max(200).optional().nullable(),
  transferOpen: z.boolean().optional(),
});

export async function PATCH(req: Request) {
  if (!(await isAdmin(req))) return unauthorized();
  const parsed = statePatchSchema.safeParse(await req.json());
  if (!parsed.success) return badRequest(parsed.error);

  const updated = await prisma.stateInfo.update({
    where: { id: 1 },
    data: parsed.data,
  });
  revalidateTag("wos-data");
  return NextResponse.json(updated);
}
