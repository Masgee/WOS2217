"use client";

import { useState } from "react";
import type { Locale } from "@/lib/i18n/messages";

type TierMode = "whale" | "mid" | "f2p";
type HeroClass = "Infantry" | "Lancer" | "Marksman";

type HeroSpec = {
  name: string;
  role: HeroClass;
  image?: string;
  source: string;
  target: string;
  status: "must" | "pick" | "skip";
  reasonId: string;
  reasonEn: string;
};

type GenTierData = {
  gen: number;
  whaleSummaryId: string;
  whaleSummaryEn: string;
  midSummaryId: string;
  midSummaryEn: string;
  f2pSummaryId: string;
  f2pSummaryEn: string;
  f2pDoublePlanId?: string;
  f2pDoublePlanEn?: string;
  heroes: HeroSpec[];
  midPicks: string[]; // names of 2+ heroes for Mid Whale
  f2pPicks: string[]; // names of 1 (or 2) heroes for F2P
};

const GEN_DATA: GenTierData[] = [
  {
    gen: 1,
    whaleSummaryId: "Ambil & max semua (Jeronimo + Natalia + Molly) untuk dominasi Rally Lead, Garrison, dan Bear Hunt.",
    whaleSummaryEn: "Max all 3 (Jeronimo + Natalia + Molly) for early Rally Lead, Garrison, and Bear Hunt dominance.",
    midSummaryId: "Fokus Natalia & Molly (atau Jeronimo jika VIP tinggi). Bahiti cukup dari shard gratis.",
    midSummaryEn: "Focus Natalia & Molly (or Jeronimo if high VIP). Bahiti comes free from shards.",
    f2pSummaryId: "Jangan habiskan Mythic General Shards di Gen 1! Pakai Molly (gratis 7-day login) + Sergey + Bahiti.",
    f2pSummaryEn: "Save all Mythic General Shards! Use Molly (free login) + Sergey + Bahiti.",
    heroes: [
      { name: "Jeronimo", role: "Infantry", image: "/heroes/jeronimo.jpeg", source: "VIP Packs / Hall of Chiefs", target: "5★ + Widget Lv.8+", status: "must", reasonId: "Buff Attack & Lethality rally terbaik hingga Gen 12+ untuk Bear & PvP.", reasonEn: "Best rally Attack & Lethality buff even through Gen 12+." },
      { name: "Natalia", role: "Infantry", image: "/heroes/natalia.jpeg", source: "First Purchase / VIP", target: "4–5★ + Widget Lv.6", status: "pick", reasonId: "Tank & stun AoE kuat di Arena serta garrison awal.", reasonEn: "Strong AoE stun tank for early Arena & garrison." },
      { name: "Molly", role: "Lancer", image: "/heroes/molly.jpeg", source: "7-Day Login / Intel", target: "5★ (Free)", status: "must", reasonId: "Gratis dan sangat kuat untuk Arena & rally awal.", reasonEn: "Free to max and carries early Arena & rallies." },
    ],
    midPicks: ["Jeronimo", "Molly"],
    f2pPicks: ["Molly"],
  },
  {
    gen: 2,
    whaleSummaryId: "Max Philly & Alonso untuk kekuatan Bear Trap, Arena, dan Garrison Gen 2.",
    whaleSummaryEn: "Max Philly & Alonso for Gen 2 Bear Trap, Arena, and Garrison.",
    midSummaryId: "Ambil Flint (Lucky Wheel) + Alonso. Philly bisa 4★ jika fokus Garrison.",
    midSummaryEn: "Pick Flint (Lucky Wheel) + Alonso. Philly at 4★ if garrisoning.",
    f2pSummaryId: "Ambil 1 hero: Flint dari Lucky Wheel (4★ cukup). Simpan Mythic Shards untuk Gen 3/4/5.",
    f2pSummaryEn: "Take 1 hero: Flint from Lucky Wheel (4★). Keep saving Mythic Shards.",
    heroes: [
      { name: "Flint", role: "Infantry", image: "/heroes/flint.jpeg", source: "Lucky Wheel", target: "4★ + Widget Lv.4", status: "must", reasonId: "Infantry Lucky Wheel pertama; tahan lama sampai Gen 5 (Hector).", reasonEn: "First Wheel Infantry; carries F2P until Gen 5 Hector." },
      { name: "Philly", role: "Lancer", image: "/heroes/phily.jpeg", source: "Hall of Chiefs / KOI", target: "4–5★ + Widget Lv.6", status: "pick", reasonId: "Healing & Attack buff bagus untuk Bear Whale & Garrison.", reasonEn: "Healing & Attack buff great for Bear & Garrison." },
      { name: "Alonso", role: "Marksman", image: "/heroes/alonso.jpeg", source: "Hall of Heroes", target: "5★ + Widget Lv.6+", status: "must", reasonId: "Marksman AoE terbaik di Gen 2–4 untuk Arena & Bear Trap.", reasonEn: "Best Marksman AoE in Gen 2–4 for Arena & Bear." },
    ],
    midPicks: ["Flint", "Alonso"],
    f2pPicks: ["Flint"],
  },
  {
    gen: 3,
    whaleSummaryId: "Ambil Mia (Bear & Lancer meta) + Greg/Logan sesuai kebutuhan Arena & Garrison.",
    whaleSummaryEn: "Max Mia (long-term Bear meta) + Greg/Logan for Arena & Garrison.",
    midSummaryId: "Wajib ambil Mia (Lucky Wheel) + Greg (Marksman Arena).",
    midSummaryEn: "Must pick Mia (Lucky Wheel) + Greg (Arena Marksman).",
    f2pSummaryId: "Ambil 1 hero: Mia dari Lucky Wheel (minimal 4★). Mia dipakai untuk Bear Hunt sampai Gen 12!",
    f2pSummaryEn: "Take 1 hero: Mia from Lucky Wheel (4★+). Used in Bear Hunt through Gen 12!",
    heroes: [
      { name: "Logan", role: "Infantry", source: "KOI / SvS", target: "Skip / 4★", status: "skip", reasonId: "Cepat tergantikan oleh Ahmose (Gen 4) & Hector (Gen 5).", reasonEn: "Quickly replaced by Ahmose (Gen 4) & Hector (Gen 5)." },
      { name: "Mia", role: "Lancer", image: "/heroes/mia.png", source: "Lucky Wheel", target: "4–5★ + Widget Lv.6+", status: "must", reasonId: "Ratu Bear Trap jangka panjang berkat chance damage boost besar.", reasonEn: "Long-term Bear Trap queen with huge damage boost." },
      { name: "Greg", role: "Marksman", source: "Hall of Heroes", target: "4–5★", status: "pick", reasonId: "Crowd control & damage Arena sangat kuat di Gen 3–4.", reasonEn: "Strong Arena CC & burst in Gen 3–4." },
    ],
    midPicks: ["Mia", "Greg"],
    f2pPicks: ["Mia"],
  },
  {
    gen: 4,
    whaleSummaryId: "Reina wajib max untuk Bear Hunt & PvP; Ahmose & Lynn melengkapi lini depan dan belakang.",
    whaleSummaryEn: "Reina is a must-max for Bear & PvP; Ahmose & Lynn round out the march.",
    midSummaryId: "Ambil Reina (Hall of Heroes) + Lynn (Lucky Wheel) atau Ahmose jika fokus Garrison.",
    midSummaryEn: "Take Reina (HoH) + Lynn (Lucky Wheel), or Ahmose for Garrison.",
    f2pSummaryId: "Ambil 1 hero: Lynn dari Lucky Wheel (4★). Simpan Mythic Shards untuk Gen 5 (double hero!).",
    f2pSummaryEn: "Take 1 hero: Lynn from Lucky Wheel (4★). Save shards for Gen 5!",
    f2pDoublePlanId: "Tabung 465–1.075 Mythic Shards dari sekarang untuk ambil 2 hero sekaligus di Gen 5 (Hector + Gwen).",
    f2pDoublePlanEn: "Save 465–1,075 Mythic Shards now so you can grab 2 heroes in Gen 5 (Hector + Gwen).",
    heroes: [
      { name: "Ahmose", role: "Infantry", source: "KOI / SvS", target: "4–5★ + Widget Lv.6", status: "pick", reasonId: "Garrison Infantry terbaik di Gen 4.", reasonEn: "Best Garrison Infantry in Gen 4." },
      { name: "Reina", role: "Lancer", image: "/heroes/reina.jpeg", source: "Hall of Heroes", target: "5★ + Widget Lv.8", status: "must", reasonId: "Skill joiner +30% Normal Attack & Bear Trap leader terbaik Gen 4–6.", reasonEn: "Top Bear leader Gen 4–6 & +30% joiner skill." },
      { name: "Lynn", role: "Marksman", image: "/heroes/lynn.jpeg", source: "Lucky Wheel", target: "4★", status: "pick", reasonId: "Murah dari Lucky Wheel untuk menggantikan Bahiti.", reasonEn: "Affordable Wheel Marksman to replace Bahiti." },
    ],
    midPicks: ["Reina", "Lynn"],
    f2pPicks: ["Lynn"],
  },
  {
    gen: 5,
    whaleSummaryId: "Generasi emas! Max Hector, Norah, dan Gwen — semuanya S-tier di PvP, Arena, dan Bear.",
    whaleSummaryEn: "Golden generation! Max Hector, Norah, and Gwen — all S-tier.",
    midSummaryId: "Wajib ambil Hector (Wheel) + Gwen (Marksman terbaik Gen 5–6).",
    midSummaryEn: "Must pick Hector (Wheel) + Gwen (best Marksman Gen 5–6).",
    f2pSummaryId: "Momen F2P ambil 2 HERO! Ambil Hector (Lucky Wheel) + Gwen (pakai tabungan Mythic Shards).",
    f2pSummaryEn: "F2P DOUBLE-HERO GEN! Grab Hector (Wheel) + Gwen (saved Mythic Shards).",
    f2pDoublePlanId: "Gen 5 adalah titik terbaik F2P ambil 2 hero: Hector (Gems Wheel) + Gwen (4★ dari 465 Mythic Shards).",
    f2pDoublePlanEn: "Gen 5 is the #1 F2P double-pick window: Hector (Wheel) + Gwen (4★ via 465 Mythic Shards).",
    heroes: [
      { name: "Hector", role: "Infantry", image: "/heroes/hector.jpeg", source: "Lucky Wheel", target: "5★ + Widget Lv.6+", status: "must", reasonId: "Infantry terbaik untuk Bear Hunt & bertahan sampai Gen 9+.", reasonEn: "Best Bear Infantry & lasts until Gen 9+." },
      { name: "Norah", role: "Lancer", source: "KOI / SvS", target: "5★ (Whale)", status: "pick", reasonId: "Garrison & PvP AoE sangat kuat untuk Whale.", reasonEn: "Strong Garrison & AoE Lancer for Whales." },
      { name: "Gwen", role: "Marksman", image: "/heroes/gwen.jpeg", source: "Hall of Heroes", target: "4–5★ + Widget Lv.6", status: "must", reasonId: "Damage Marksman tertinggi Gen 5–6 untuk Bear & Arena.", reasonEn: "Highest Marksman DPS in Gen 5–6 for Bear & Arena." },
    ],
    midPicks: ["Hector", "Gwen"],
    f2pPicks: ["Hector", "Gwen"],
  },
  {
    gen: 6,
    whaleSummaryId: "Max Wayne (Bear & PvP Marksman) + Renee (Wheel) + Wu Ming.",
    whaleSummaryEn: "Max Wayne (Bear & PvP) + Renee (Wheel) + Wu Ming.",
    midSummaryId: "Ambil Renee (Wheel) + Wayne (Hall of Heroes).",
    midSummaryEn: "Take Renee (Wheel) + Wayne (Hall of Heroes).",
    f2pSummaryId: "Ambil 1 hero: Renee dari Lucky Wheel (4★). Skip Wayne & Wu Ming jika sudah punya Hector + Gwen.",
    f2pSummaryEn: "Take 1 hero: Renee from Lucky Wheel (4★). Save shards for Gen 7 Bradley.",
    heroes: [
      { name: "Wu Ming", role: "Infantry", source: "KOI / SvS", target: "4–5★", status: "pick", reasonId: "Tank Garrison solid untuk Whale, tapi F2P cukup Hector.", reasonEn: "Solid Garrison tank for Whales; F2P keeps Hector." },
      { name: "Renee", role: "Lancer", image: "/heroes/rene.jpeg", source: "Lucky Wheel", target: "4★ + Widget Lv.4", status: "must", reasonId: "Lancer Lucky Wheel murah untuk upgrade dari Mia/Molly di PvP.", reasonEn: "Affordable Wheel Lancer upgrade for PvP." },
      { name: "Wayne", role: "Marksman", image: "/heroes/wayne.jpeg", source: "Hall of Heroes", target: "5★ + Widget Lv.6+", status: "must", reasonId: "Damage Marksman konsisten untuk Bear & Rally Lead.", reasonEn: "Consistent Marksman DPS for Bear & Rallies." },
    ],
    midPicks: ["Renee", "Wayne"],
    f2pPicks: ["Renee"],
  },
  {
    gen: 7,
    whaleSummaryId: "Bradley wajib max (Marksman Wheel monster); Edith & Gordon melengkapi Garrison & Rally.",
    whaleSummaryEn: "Bradley is a must-max monster; Edith & Gordon complete Garrison & Rally.",
    midSummaryId: "Wajib ambil Bradley (Wheel) + Edith (Infantry) atau Gordon.",
    midSummaryEn: "Must pick Bradley (Wheel) + Edith (Infantry) or Gordon.",
    f2pSummaryId: "Ambil 1 hero: Bradley dari Lucky Wheel (wajib 5★!). Bradley dipakai di Bear Hunt sampai Gen 9+.",
    f2pSummaryEn: "Take 1 hero: Bradley from Lucky Wheel (5★!). Carries Bear Hunt through Gen 9+.",
    heroes: [
      { name: "Edith", role: "Infantry", source: "KOI / SvS", target: "4–5★", status: "pick", reasonId: "Infantry shield & garrison kuat di Gen 7–8.", reasonEn: "Strong shield & garrison Infantry in Gen 7–8." },
      { name: "Gordon", role: "Lancer", source: "Hall of Heroes", target: "4–5★", status: "pick", reasonId: "Damage Lancer & PvP AoE bagus untuk Mid Whale+.", reasonEn: "Great Lancer PvP damage for Mid Whales+." },
      { name: "Bradley", role: "Marksman", image: "/heroes/bradley.jpeg", source: "Lucky Wheel", target: "5★ + Widget Lv.6+", status: "must", reasonId: "Marksman terbaik di Lucky Wheel — wajib max untuk Bear & Arena.", reasonEn: "Best Lucky Wheel Marksman — must max for Bear & Arena." },
    ],
    midPicks: ["Bradley", "Edith"],
    f2pPicks: ["Bradley"],
  },
  {
    gen: 8,
    whaleSummaryId: "Max Gatot, Sonya, dan Hendrik untuk menjaga dominasi SvS & Foundry.",
    whaleSummaryEn: "Max Gatot, Sonya, and Hendrik to hold SvS & Foundry dominance.",
    midSummaryId: "Ambil Gatot (Lucky Wheel) + Sonya (Lancer terbaik Gen 8).",
    midSummaryEn: "Take Gatot (Lucky Wheel) + Sonya (top Gen 8 Lancer).",
    f2pSummaryId: "Ambil 1 hero: Gatot dari Lucky Wheel (4–5★) untuk menggantikan Hector di PvP.",
    f2pSummaryEn: "Take 1 hero: Gatot from Lucky Wheel (4–5★) as your new PvP Infantry.",
    heroes: [
      { name: "Gatot", role: "Infantry", source: "Lucky Wheel", target: "4–5★ + Widget Lv.4+", status: "must", reasonId: "Infantry Wheel super tebal untuk Arena & rally defense.", reasonEn: "Tanky Wheel Infantry for Arena & defense." },
      { name: "Sonya", role: "Lancer", source: "Hall of Heroes", target: "4–5★", status: "must", reasonId: "Lancer meta Gen 8–9 untuk Mid Whale & Whale.", reasonEn: "Meta Lancer in Gen 8–9 for Mid Whales+." },
      { name: "Hendrik", role: "Marksman", source: "KOI / SvS", target: "Skip (F2P) / 5★", status: "skip", reasonId: "Bradley (Gen 7) masih sangat kuat untuk Bear & PvP.", reasonEn: "Gen 7 Bradley still outperforms for cost." },
    ],
    midPicks: ["Gatot", "Sonya"],
    f2pPicks: ["Gatot"],
  },
  {
    gen: 9,
    whaleSummaryId: "Max Magnus, Fred (Wheel), dan Xura untuk kekuatan penuh Gen 9.",
    whaleSummaryEn: "Max Magnus, Fred (Wheel), and Xura for full Gen 9 power.",
    midSummaryId: "Ambil Fred (Wheel) + Magnus atau Xura.",
    midSummaryEn: "Take Fred (Wheel) + Magnus or Xura.",
    f2pSummaryId: "Ambil Fred (Lucky Wheel). Jika tabungan Mythic Shards penuh (>1.000), bisa ambil Magnus sebagai hero ke-2.",
    f2pSummaryEn: "Take Fred (Wheel). If you saved 1,000+ Mythic Shards, optionally grab Magnus as 2nd.",
    f2pDoublePlanId: "Opsi Double Hero F2P ke-2: Jika punya 1.075 Mythic Shards, ambil Magnus (Infantry) bersama Fred (Wheel).",
    f2pDoublePlanEn: "2nd F2P Double-Pick option: If holding 1,075 shards, pair Magnus (Infantry) with Fred (Wheel).",
    heroes: [
      { name: "Magnus", role: "Infantry", source: "KOI / SvS", target: "4–5★", status: "pick", reasonId: "Infantry sangat tangguh untuk PvP & SvS.", reasonEn: "Very durable Infantry for PvP & SvS." },
      { name: "Fred", role: "Lancer", source: "Lucky Wheel", target: "4–5★", status: "must", reasonId: "Lancer Lucky Wheel terbaru; hemat gems & kuat di Arena.", reasonEn: "Latest Wheel Lancer; cost-efficient Arena upgrade." },
      { name: "Xura", role: "Marksman", source: "Hall of Heroes", target: "4–5★", status: "pick", reasonId: "Marksman burst tinggi untuk Whale & Mid Whale.", reasonEn: "High-burst Marksman for Mid Whales+." },
    ],
    midPicks: ["Fred", "Magnus"],
    f2pPicks: ["Fred"],
  },
  {
    gen: 10,
    whaleSummaryId: "Blanchette wajib max (Marksman Bear & PvP baru) bersama Gregory & Freya.",
    whaleSummaryEn: "Blanchette is a must-max Marksman alongside Gregory & Freya.",
    midSummaryId: "Ambil Blanchette (Wheel) + Gregory (Infantry) atau Freya.",
    midSummaryEn: "Take Blanchette (Wheel) + Gregory (Infantry) or Freya.",
    f2pSummaryId: "Ambil 1 hero wajib: Blanchette dari Lucky Wheel (5★) — pengganti resmi Bradley!",
    f2pSummaryEn: "Take 1 must-have hero: Blanchette from Lucky Wheel (5★) — replaces Bradley!",
    heroes: [
      { name: "Gregory", role: "Infantry", source: "KOI / SvS", target: "4–5★", status: "pick", reasonId: "Infantry meta Gen 10 untuk Garrison & SvS.", reasonEn: "Gen 10 meta Infantry for Garrison & SvS." },
      { name: "Freya", role: "Lancer", source: "Hall of Heroes", target: "4–5★", status: "pick", reasonId: "Lancer kuat di PvP untuk Mid Whale & Whale.", reasonEn: "Strong PvP Lancer for Mid Whales+." },
      { name: "Blanchette", role: "Marksman", image: "/heroes/blanchette.jpeg", source: "Lucky Wheel", target: "5★ + Widget Lv.6+", status: "must", reasonId: "Marksman Lucky Wheel terbaik Gen 10 untuk Bear Trap & Arena.", reasonEn: "Best Gen 10 Wheel Marksman for Bear & Arena." },
    ],
    midPicks: ["Blanchette", "Gregory"],
    f2pPicks: ["Blanchette"],
  },
  {
    gen: 11,
    whaleSummaryId: "Max Rufus (Bear Marksman baru), Eleonora (Wheel), dan Lloyd.",
    whaleSummaryEn: "Max Rufus (new Bear Marksman), Eleonora (Wheel), and Lloyd.",
    midSummaryId: "Ambil Eleonora (Wheel) + Rufus (Marksman Bear terbaik Gen 11).",
    midSummaryEn: "Take Eleonora (Wheel) + Rufus (top Gen 11 Bear Marksman).",
    f2pSummaryId: "Ambil 1 hero: Eleonora dari Lucky Wheel (4–5★). F2P tetap pakai Blanchette untuk Marksman.",
    f2pSummaryEn: "Take 1 hero: Eleonora from Lucky Wheel (4–5★). Keep Blanchette for Marksman.",
    heroes: [
      { name: "Eleonora", role: "Infantry", source: "Lucky Wheel", target: "4–5★", status: "must", reasonId: "Infantry Lucky Wheel terbaru untuk menggantikan Gatot/Hector.", reasonEn: "Latest Wheel Infantry upgrade." },
      { name: "Lloyd", role: "Lancer", source: "Hall of Heroes", target: "4–5★", status: "pick", reasonId: "Lancer PvP solid untuk Whale & Mid Whale.", reasonEn: "Solid PvP Lancer for Mid Whales+." },
      { name: "Rufus", role: "Marksman", image: "/heroes/rufus.jpg", source: "KOI / SvS", target: "5★ + Widget Lv.8", status: "must", reasonId: "Marksman Rally & Bear Trap terkuat di Gen 11–12.", reasonEn: "Strongest Rally & Bear Marksman in Gen 11–12." },
    ],
    midPicks: ["Eleonora", "Rufus"],
    f2pPicks: ["Eleonora"],
  },
  {
    gen: 12,
    whaleSummaryId: "Max seluruh roster Gen 12 untuk mempertahankan posisi Top Rally Leader.",
    whaleSummaryEn: "Max the full Gen 12 roster to maintain Top Rally Leader status.",
    midSummaryId: "Ambil Hero Lucky Wheel Gen 12 + 1 Hero DPS terkuat (Marksman/Lancer).",
    midSummaryEn: "Pick the Gen 12 Wheel hero + 1 top DPS hero.",
    f2pSummaryId: "Ambil 1 hero dari Lucky Wheel Gen 12, dan kombinasikan dengan Blanchette + Mia untuk Bear.",
    f2pSummaryEn: "Pick 1 Lucky Wheel hero in Gen 12, paired with Blanchette + Mia for Bear.",
    heroes: [
      { name: "Gen 12 Infantry", role: "Infantry", source: "KOI / SvS", target: "4–5★", status: "pick", reasonId: "Lini depan terbaru untuk Garrison & SvS.", reasonEn: "Latest frontline for Garrison & SvS." },
      { name: "Gen 12 Lancer", role: "Lancer", source: "Lucky Wheel", target: "4–5★", status: "must", reasonId: "Hero Lucky Wheel hemat gems di Gen 12.", reasonEn: "Cost-efficient Lucky Wheel pick in Gen 12." },
      { name: "Rufus (Carryover)", role: "Marksman", image: "/heroes/rufus.jpg", source: "KOI / SvS", target: "5★", status: "must", reasonId: "Tetap menjadi Marksman utama Bear & PvP di Gen 12.", reasonEn: "Remains top Bear & PvP Marksman in Gen 12." },
    ],
    midPicks: ["Gen 12 Lancer", "Rufus (Carryover)"],
    f2pPicks: ["Gen 12 Lancer"],
  },
];

export function HeroTierGuide({ locale }: { locale: Locale }) {
  const isId = locale === "id";
  const [gen, setGen] = useState(5);
  const [tier, setTier] = useState<TierMode>("whale");

  const current = GEN_DATA.find((g) => g.gen === gen) ?? GEN_DATA[0];

  const visibleHeroes =
    tier === "whale"
      ? current.heroes
      : tier === "mid"
        ? current.heroes.filter((h) => current.midPicks.includes(h.name))
        : current.heroes.filter((h) => current.f2pPicks.includes(h.name));

  const skippedHeroes =
    tier === "whale"
      ? []
      : current.heroes.filter((h) => !visibleHeroes.some((v) => v.name === h.name));

  const summary =
    tier === "whale"
      ? isId ? current.whaleSummaryId : current.whaleSummaryEn
      : tier === "mid"
        ? isId ? current.midSummaryId : current.midSummaryEn
        : isId ? current.f2pSummaryId : current.f2pSummaryEn;

  const doublePlan = tier === "f2p" ? (isId ? current.f2pDoublePlanId : current.f2pDoublePlanEn) : undefined;

  return (
    <div className="htier stack" style={{ ["--stack-gap" as string]: "1.5rem" }}>
      {/* Generation Slider */}
      <div className="card htier-gen">
        <div className="htier-gen__nav">
          <button
            type="button"
            className="htier-gen__btn"
            onClick={() => setGen((g) => Math.max(1, g - 1))}
            disabled={gen <= 1}
            aria-label="Previous generation"
          >
            ‹
          </button>
          <div className="htier-gen__label">
            <span className="eyebrow">Generation</span>
            <strong>GEN {gen}</strong>
          </div>
          <button
            type="button"
            className="htier-gen__btn"
            onClick={() => setGen((g) => Math.min(12, g + 1))}
            disabled={gen >= 12}
            aria-label="Next generation"
          >
            ›
          </button>
        </div>

        <div className="htier-gen__pills" role="tablist" aria-label="Select generation">
          {GEN_DATA.map((g) => (
            <button
              key={g.gen}
              type="button"
              role="tab"
              aria-selected={gen === g.gen}
              className={`htier-gen__pill ${gen === g.gen ? "is-active" : ""}`}
              onClick={() => setGen(g.gen)}
            >
              G{g.gen}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Tier Buttons: Whale / Mid Whale / F2P */}
      <div className="htier__tabs" role="tablist" aria-label="Select spender tier">
        <button
          type="button"
          role="tab"
          aria-selected={tier === "whale"}
          className={`htier__tab htier__tab--whale ${tier === "whale" ? "is-active" : ""}`}
          onClick={() => setTier("whale")}
        >
          <strong>1. Whale</strong>
          <span>{isId ? "Ambil semua hero (3)" : "Take all heroes (3)"}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tier === "mid"}
          className={`htier__tab htier__tab--mid ${tier === "mid" ? "is-active" : ""}`}
          onClick={() => setTier("mid")}
        >
          <strong>2. Mid Whale</strong>
          <span>{isId ? "Minimal 2 hero terbaik" : "Min. 2 priority heroes"}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tier === "f2p"}
          className={`htier__tab htier__tab--f2p ${tier === "f2p" ? "is-active" : ""}`}
          onClick={() => setTier("f2p")}
        >
          <strong>3. F2P</strong>
          <span>{isId ? "1 Lucky Wheel (+ Saving Plan)" : "1 Lucky Wheel (+ Saving Plan)"}</span>
        </button>
      </div>

      {/* Strategy Summary & F2P Double-Pick Planning */}
      <div className="card htier__summary">
        <p style={{ margin: 0, fontWeight: 600 }}>{summary}</p>
        {doublePlan ? (
          <div className="htier__plan">
            <span className="badge badge--ice">{isId ? "F2P 2-Hero Plan" : "F2P 2-Hero Plan"}</span>
            <span className="text-sm">{doublePlan}</span>
          </div>
        ) : null}
      </div>

      {/* Recommended Hero Portrait Cards */}
      <div className="htier__grid">
        {visibleHeroes.map((h) => (
          <article key={h.name} className="card htier__card">
            <div className="htier__portrait">
              {h.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={h.image} alt={h.name} />
              ) : (
                <span className="htier__fallback">{h.name.slice(0, 2).toUpperCase()}</span>
              )}
              <span className="htier__role">{h.role}</span>
            </div>

            <div className="htier__body">
              <div className="cluster" style={{ justifyContent: "space-between", ["--cluster-gap" as string]: "0.4rem" }}>
                <h3>{h.name}</h3>
                <span className="badge badge--gold">{isId ? "Wajib Ambil" : "Must Pick"}</span>
              </div>

              <div className="htier__meta">
                <span><strong>{isId ? "Sumber:" : "Source:"}</strong> {h.source}</span>
                <span><strong>Target:</strong> {h.target}</span>
              </div>

              <p className="muted text-sm" style={{ margin: 0 }}>
                {isId ? h.reasonId : h.reasonEn}
              </p>
            </div>
          </article>
        ))}
      </div>

      {/* Skipped Heroes (for Mid Whale / F2P) */}
      {skippedHeroes.length > 0 ? (
        <div className="htier__skip">
          <span className="muted text-xs" style={{ fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em" }}>
            {isId ? "Bisa Di-Skip di Tier Ini:" : "Safe to Skip in This Tier:"}
          </span>
          <div className="htier__skip-list">
            {skippedHeroes.map((h) => (
              <div key={h.name} className="htier__skip-pill">
                <strong>{h.name} ({h.role})</strong>
                <span className="muted text-xs">{isId ? h.reasonId : h.reasonEn}</span>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
