import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { isAdminSession } from "@/lib/api";
import { getStateInfo } from "@/lib/queries";
import { PageHero } from "@/components/PageHero";
import { AdminDashboard, AdminLogin } from "@/components/AdminDashboard";

export const metadata: Metadata = { title: "Council Admin" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const authed = await isAdminSession();

  if (!authed) {
    return (
      <>
        <PageHero eyebrow="Leadership" title="Council Admin">
          Manage State 2217 announcements, transfer applications, event schedules, and WhiteoutStats sync.
        </PageHero>
        <section className="section">
          <div className="container">
            <AdminLogin />
          </div>
        </section>
      </>
    );
  }

  const [state, announcements, transfers, events, alliances] = await Promise.all([
    getStateInfo(),
    prisma.announcement.findMany({ orderBy: [{ pinned: "desc" }, { createdAt: "desc" }] }),
    prisma.transferApplication.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.event.findMany({ include: { alliance: true }, orderBy: { startsAt: "asc" } }),
    prisma.alliance.findMany({ select: { id: true, tag: true, name: true }, orderBy: { rank: "asc" } }),
  ]);

  return (
    <>
      <PageHero eyebrow="Leadership" title="Council Admin">
        Manage State 2217 announcements, transfer applications, event schedules, and WhiteoutStats sync.
      </PageHero>
      <section className="section">
        <div className="container">
          <AdminDashboard
            state={{
              president: state.president,
              presidentTag: state.presidentTag,
              motto: state.motto,
              discordUrl: state.discordUrl,
              transferOpen: state.transferOpen,
            }}
            announcements={announcements}
            transfers={transfers}
            events={events.map((e) => ({
              id: e.id,
              title: e.title,
              category: e.category,
              startsAtIso: e.startsAt.toISOString(),
              durationMin: e.durationMin,
              recurrence: e.recurrence,
              allianceTag: e.alliance?.tag ?? null,
            }))}
            alliances={alliances}
          />
        </div>
      </section>
    </>
  );
}
