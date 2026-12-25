// Seed data for State 2217. Run: npm run db:seed
// Includes real State 2217 data (President, creation date, metrics, Top 100 totals)
// plus placeholder entries for the remaining alliances/events.
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const DAY = 24 * 60 * 60 * 1000;
const now = new Date();
const utcAt = (offsetDays, hour, minute = 0) => {
  const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), hour, minute));
  return new Date(d.getTime() + offsetDays * DAY);
};

async function main() {
  await prisma.event.deleteMany();
  await prisma.alliance.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.rule.deleteMany();
  await prisma.guide.deleteMany();
  await prisma.svsRecord.deleteMany();
  await prisma.president.deleteMany();

  const metrics = {
    statePower: "510.46B",
    chiefs: 1949,
    active7d: 1013,
    active14d: 1079,
    active30d: 1163,
    totalAlliances: 253,
    top100: [
      { label: "Alliance Power", value: "513.07B" },
      { label: "Alliance Kills", value: "47.03B" },
      { label: "Chief Power", value: "91.06B" },
      { label: "Kills", value: "32.32B" },
      { label: "Hero Power", value: "2.09B" },
      { label: "Hero Total", value: "15.90B" },
      { label: "Troop Power", value: "99.77B" },
      { label: "Building Power", value: "1.21B" },
      { label: "Research Power", value: "10.28B" },
      { label: "Hero Without Equip", value: "529.4M" },
      { label: "Hero Equip", value: "83.4M" },
      { label: "Chief Gear Power", value: "2.58B" },
      { label: "Chief Charm Power", value: "2.96B" },
      { label: "Pet Power", value: "3.95B" },
      { label: "Island Prosperity", value: "29.9M" },
      { label: "Migrant Score", value: "485.9M" },
      { label: "The Labyrinth", value: "194.3K" },
      { label: "Expert Power", value: "5.76B" },
    ],
  };

  await prisma.stateInfo.upsert({
    where: { id: 1 },
    update: {
      number: 2217,
      name: "State 2217",
      motto: "Forged in Frost. United in Fire.",
      language: "English / Korean / Turkish / Chinese / Indonesian",
      president: "우주 wooju",
      presidentTag: "ZOE",
      openedAt: new Date("2024-12-16T00:00:00.000Z"),
      discordUrl: "https://discord.gg/your-invite",
      transferOpen: true,
      metrics,
    },
    create: {
      id: 1,
      number: 2217,
      name: "State 2217",
      motto: "Forged in Frost. United in Fire.",
      language: "English / Korean / Turkish / Chinese / Indonesian",
      president: "우주 wooju",
      presidentTag: "ZOE",
      openedAt: new Date("2024-12-16T00:00:00.000Z"),
      discordUrl: "https://discord.gg/your-invite",
      transferOpen: true,
      metrics,
    },
  });

  const alliances = [
    { tag: "ZOE", name: "ZOE", rank: 1, leader: "익구 ikQoo", powerM: 100533, language: "Multi-language / Korean", timezone: "UTC+9", recruiting: true, minFurnace: "FC5", bannerColor: "#5ec8ff", description: "Rank #1 alliance in State 2217. Organized SvS rallies and strong Bear Hunt." },
    { tag: "ZOA", name: "ZOA", rank: 2, leader: "NEMESIS_땅새_E", powerM: 83349, language: "Multi-language / Korean", timezone: "UTC+9", recruiting: true, minFurnace: "FC4", bannerColor: "#a78bfa", description: "Rank #2 alliance. Active in Foundry, Canyon Clash, and SvS." },
    { tag: "ASS", name: "AllShallSuffer", rank: 3, leader: "Mjærc", powerM: 73146, language: "English / Multi-language", timezone: "UTC+1", recruiting: true, minFurnace: "FC4", bannerColor: "#f59e0b", description: "Rank #3 alliance. Coordinated fighters and steady event schedule." },
    { tag: "DWN", name: "Dawnlight", rank: 4, leader: "sunyul", powerM: 57831, language: "Multi-language", timezone: "UTC+7", recruiting: true, minFurnace: "FC3", bannerColor: "#34d399", description: "Rank #4 alliance. Friendly, active, and SvS-focused." },
    { tag: "TP1", name: "FirstPunisher", rank: 5, leader: "Spy Abo0od", powerM: 43042, language: "Multi-language / Arabic", timezone: "UTC+3", recruiting: true, minFurnace: "FC3", bannerColor: "#f472b6", description: "Rank #5 alliance. Welcoming active players and incoming transfers." },
  ];
  const created = [];
  for (const a of alliances) created.push(await prisma.alliance.create({ data: a }));
  const byTag = Object.fromEntries(created.map((a) => [a.tag, a.id]));

  await prisma.announcement.createMany({
    data: [
      { title: "SvS Preparation Week starts soon", body: "Save your speedups, Fire Crystals, and hero shards. Check the SvS Prep guide for the daily breakdown.", level: "svs", pinned: true, author: "Council" },
      { title: "Sunfire Castle rotation updated", body: "The castle rotation for the next 3 cycles has been agreed by NAP alliances. See the Rules page.", level: "important", author: "President" },
      { title: "Transfer window is open", body: "We welcome active players who want a drama-free, organized state. Apply through the Transfer page.", level: "info", author: "Council" },
    ],
  });

const utcFixed = (isoDate, hour, minute = 0) =>
  new Date(`${isoDate}T${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00.000Z`);

  const allianceSchedules = [
    // ZOE
    { tag: "ZOE", title: "Bear Trap 1", h: 12, m: 0, dur: 30, rec: "every2days", date: "2026-12-24" },
    { tag: "ZOE", title: "Bear Trap 2", h: 13, m: 0, dur: 30, rec: "every2days", date: "2026-12-24" },
    { tag: "ZOE", title: "Foundry Battle – Legion 1", h: 14, m: 0, dur: 60, rec: "biweekly", date: "2026-12-27" },
    { tag: "ZOE", title: "Foundry Battle – Legion 2", h: 12, m: 0, dur: 60, rec: "biweekly", date: "2026-12-27" },
    { tag: "ZOE", title: "Canyon Clash – Legion 1", h: 14, m: 0, dur: 60, rec: "biweekly", date: "2026-12-26" },
    { tag: "ZOE", title: "Canyon Clash – Legion 2", h: 12, m: 0, dur: 60, rec: "biweekly", date: "2026-12-26" },
    // ZOA
    { tag: "ZOA", title: "Bear Trap 1", h: 11, m: 30, dur: 30, rec: "every2days", date: "2026-12-24" },
    { tag: "ZOA", title: "Bear Trap 2", h: 12, m: 30, dur: 30, rec: "every2days", date: "2026-12-24" },
    { tag: "ZOA", title: "Foundry Battle – Legion 1", h: 12, m: 0, dur: 60, rec: "biweekly", date: "2026-12-27" },
    { tag: "ZOA", title: "Foundry Battle – Legion 2", h: 14, m: 0, dur: 60, rec: "biweekly", date: "2026-12-27" },
    { tag: "ZOA", title: "Canyon Clash – Legion 1", h: 12, m: 0, dur: 60, rec: "biweekly", date: "2026-12-26" },
    { tag: "ZOA", title: "Canyon Clash – Legion 2", h: 14, m: 0, dur: 60, rec: "biweekly", date: "2026-12-26" },
    // DWN
    { tag: "DWN", title: "Bear Trap 1", h: 13, m: 5, dur: 30, rec: "every2days", date: "2026-12-24" },
    { tag: "DWN", title: "Bear Trap 2", h: 14, m: 40, dur: 30, rec: "every2days", date: "2026-12-24" },
    { tag: "DWN", title: "Foundry Battle – Legion 1", h: 14, m: 0, dur: 60, rec: "biweekly", date: "2026-12-27" },
    { tag: "DWN", title: "Foundry Battle – Legion 2", h: 12, m: 0, dur: 60, rec: "biweekly", date: "2026-12-27" },
    { tag: "DWN", title: "Canyon Clash – Legion 1", h: 14, m: 0, dur: 60, rec: "biweekly", date: "2026-12-26" },
    { tag: "DWN", title: "Canyon Clash – Legion 2", h: 12, m: 0, dur: 60, rec: "biweekly", date: "2026-12-26" },
    // ASS
    { tag: "ASS", title: "Bear Trap 1", h: 19, m: 0, dur: 30, rec: "every2days", date: "2026-12-24" },
    { tag: "ASS", title: "Bear Trap 2", h: 14, m: 0, dur: 30, rec: "every2days", date: "2026-12-24" },
    { tag: "ASS", title: "Foundry Battle – Legion 1", h: 19, m: 0, dur: 60, rec: "biweekly", date: "2026-12-27" },
    { tag: "ASS", title: "Foundry Battle – Legion 2", h: 14, m: 0, dur: 60, rec: "biweekly", date: "2026-12-27" },
    { tag: "ASS", title: "Canyon Clash – Legion 1", h: 19, m: 0, dur: 60, rec: "biweekly", date: "2026-12-26" },
    { tag: "ASS", title: "Canyon Clash – Legion 2", h: 14, m: 0, dur: 60, rec: "biweekly", date: "2026-12-26" },
    // TP1
    { tag: "TP1", title: "Bear Trap 1", h: 18, m: 0, dur: 30, rec: "every2days", date: "2026-12-24" },
    { tag: "TP1", title: "Bear Trap 2", h: 13, m: 0, dur: 30, rec: "every2days", date: "2026-12-24" },
    { tag: "TP1", title: "Foundry Battle – Legion 1", h: 18, m: 0, dur: 60, rec: "biweekly", date: "2026-12-27" },
    { tag: "TP1", title: "Foundry Battle – Legion 2", h: 14, m: 0, dur: 60, rec: "biweekly", date: "2026-12-27" },
    { tag: "TP1", title: "Canyon Clash – Legion 1", h: 18, m: 0, dur: 60, rec: "biweekly", date: "2026-12-26" },
    { tag: "TP1", title: "Canyon Clash – Legion 2", h: 14, m: 0, dur: 60, rec: "biweekly", date: "2026-12-26" },
  ];

  await prisma.event.createMany({
    data: [
      { title: "Sunfire Castle Battle", category: "castle", startsAt: utcAt(3, 12), durationMin: 360, recurrence: "biweekly", description: "State-wide castle fight. Follow NAP rotation rules." },
      { title: "SvS Preparation – Day 1", category: "svs", startsAt: utcAt(5, 0), durationMin: 1440, recurrence: "monthly", description: "Day 1: Construction & Fire Crystal." },
      { title: "SvS Battle Phase", category: "svs", startsAt: utcAt(10, 12), durationMin: 360, recurrence: "monthly", description: "Teleport into enemy state. Rally leaders check Discord." },
      { title: "Minister Appointment Reset", category: "state", startsAt: utcAt(1, 0), durationMin: 15, recurrence: "daily" },
      ...allianceSchedules.map((s) => ({
        title: s.title,
        category: "alliance",
        startsAt: utcFixed(s.date, s.h, s.m),
        durationMin: s.dur,
        recurrence: s.rec,
        allianceId: byTag[s.tag],
      })),
    ],
  });

  await prisma.rule.createMany({
    data: [
      {
        category: "general",
        order: 1,
        title: "Respect & friendly banter only",
        body: "Mocking, insulting, or harassing other players is not allowed. Friendly teasing among close friends is fine, but keep state chat welcoming and drama-free.",
        translations: {
          id: {
            title: "Saling menghormati & dilarang mengejek",
            body: "Dilarang mengejek atau merendahkan pemain lain. Bercanda sesama teman yang sudah akrab diperbolehkan, tetap jaga suasana chat state tetap damai dan bebas drama.",
          },
        },
      },
      {
        category: "general",
        order: 2,
        title: "Play at your own pace",
        body: "Events are relaxed and free for everyone — feel free to push for namecards, city skins, or event rewards anytime based on your own backpack.",
        translations: {
          id: {
            title: "Bebas ambil event sesuai tas masing-masing",
            body: "State 2217 santai dan damai — semua pemain bebas mengikuti event untuk mengejar kartu nama, skin city, atau hadiah lainnya sesuai isi tas masing-masing.",
          },
        },
      },
      {
        category: "nap",
        order: 1,
        title: "Peaceful state & alliance hopping",
        body: "State 2217 is a peaceful, all-state NAP community. Players are welcome to temporarily visit another alliance (with R4/R5 permission) for Bear Trap or weekly events like Foundry Battle.",
        translations: {
          id: {
            title: "State damai & bebas pindah sementara untuk event",
            body: "State 2217 adalah state yang damai. Pemain bebas bergabung sementara ke aliansi lain (atas izin R4/R5) untuk ikut Bear Trap atau event mingguan seperti Foundry Battle.",
          },
        },
      },
      {
        category: "kill-event",
        order: 1,
        title: "No attacks during Kill Event (KE)",
        body: "Zero unprovoked attacks during Brothers in Arms / Kill Event. PvP hits are only allowed by mutual agreement between the players involved.",
        translations: {
          id: {
            title: "Tidak ada serangan saat Kill Event (KE)",
            body: "Selama Kill Event tidak ada serangan sama sekali. Serangan hanya diperbolehkan jika sudah ada kesepakatan antar pemain yang bersangkutan.",
          },
        },
      },
      {
        category: "facilities",
        order: 1,
        title: "Sunfire Castle & facilities sharing",
        body: "Sunfire Castle, Fortresses, Strongholds, and facilities are shared peacefully among alliances based on mutual R5 coordination.",
        translations: {
          id: {
            title: "Rotasi Sunfire Castle & fasilitas yang damai",
            body: "Sunfire Castle, Fortress, Stronghold, dan fasilitas dibagi secara adil dan damai berdasarkan koordinasi antar R5.",
          },
        },
      },
      {
        category: "gathering",
        order: 1,
        title: "Respect gatherers & finish tiles",
        body: "Do not attack players on resource tiles (first come, first served). Always finish your tile completely so fresh tiles can spawn.",
        translations: {
          id: {
            title: "Larangan tile hit & habiskan tile",
            body: "Dilarang menyerang pemain yang sedang gathering (siapa cepat dia dapat). Selalu habiskan tile sampai bersih agar tile baru bisa muncul.",
          },
        },
      },
      {
        category: "svs",
        order: 1,
        title: "Free upgrades unless saving is called",
        body: "You are free to upgrade and spend resources anytime. Saving is only requested when state leadership announces a saving call for an upcoming SvS.",
        translations: {
          id: {
            title: "Bebas upgrade kecuali ada arahan saving SvS",
            body: "Pemain bebas upgrade kapan saja sesuai kebutuhan. Menabung (saving) hanya dilakukan jika pimpinan state mengumumkan untuk saving menjelang SvS tertentu.",
          },
        },
      },
    ],
  });

  await prisma.guide.createMany({
    data: [
      { slug: "svs-prep", category: "svs", order: 1, title: "SvS Preparation Day-by-Day", summary: "What to save and spend on each day of Prep Week.", content: "Day 1 – Construction & Fire Crystal\nDay 2 – Hero shards & Recruitment\nDay 3 – Research & Chief Gear\nDay 4 – Troop training\nDay 5 – Total mobilization (everything)" },
      { slug: "beginner-path", category: "beginner", order: 2, title: "Beginner Progression Path", summary: "First 30 days: furnace, heroes, and research priorities.", content: "Rush Furnace, keep survivors healthy, join an active alliance, and complete daily intel missions." },
      { slug: "hero-tiers", category: "heroes", order: 3, title: "Hero Tier List by Generation", summary: "Which heroes to invest in for F2P and spenders.", content: "Gen 1: Jeronimo, Natalia, Molly...\nGen 2: Flint, Philly, Alonso...\n(Update for current generation.)" },
      { slug: "bear-hunt", category: "events", order: 4, title: "Bear Hunt Damage Guide", summary: "Formation and rally tips for maximum Bear damage.", content: "Use your strongest marksman-heavy formation and join every rally." },
    ],
  });

  await prisma.svsRecord.createMany({
    data: [
      { opponentState: 2198, date: new Date(now.getTime() - 30 * DAY), prepResult: "win", battleResult: "win", notes: "Castle captured in the first hour." },
      { opponentState: 2241, date: new Date(now.getTime() - 60 * DAY), prepResult: "win", battleResult: "loss", notes: "Close fight, lost on final rally." },
      { opponentState: 2203, date: new Date(now.getTime() - 90 * DAY), prepResult: "loss", battleResult: "win" },
    ],
  });

  await prisma.president.createMany({
    data: [
      { name: "우주 wooju", alliance: "ZOE", termStart: new Date("2026-12-19T00:00:00.000Z"), note: "Current President" },
      { name: "Pan", alliance: "ZOE", termStart: new Date("2026-12-05T18:00:00.000Z"), termEnd: new Date("2026-12-19T00:00:00.000Z"), note: "SvS Season 47 · High King" },
      { name: "BP", alliance: "ZOE", termStart: new Date("2026-11-07T18:00:00.000Z"), termEnd: new Date("2026-12-05T18:00:00.000Z"), note: "SvS Season 46 · High King" },
    ],
  });

  console.log("✅ State 2217 database seeded.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
