"use client";

import { useState } from "react";
import { BEAR_HUNT_GENS, type HeroPick, type TroopType } from "@/lib/bear-hunt-data";
import type { Locale } from "@/lib/i18n/messages";
import { Icon } from "./Icon";

const troopColor: Record<TroopType, string> = {
  Infantry: "var(--c-ice)",
  Lancer: "var(--c-violet)",
  Marksman: "var(--c-gold)",
};

const copy: Record<
  Locale,
  {
    whaleBadge: string;
    whaleTitle: string;
    f2pBadge: string;
    f2pTitle: string;
    ratioLabel: string;
    joinerBadge: string;
    joinerTitle: string;
    joinerIntro: string;
    joiners: string[];
    avoidLabel: string;
    avoidText: string;
    tipsBadge: string;
    checklistTitle: string;
    checklist: string[];
  }
> = {
  en: {
    whaleBadge: "Whale / Spender",
    whaleTitle: "Whale Hero Recommendations",
    f2pBadge: "F2P / Low Spender",
    f2pTitle: "F2P Hero Recommendations",
    ratioLabel: "Ratio",
    joinerBadge: "Rally Joiner Guide",
    joinerTitle: "Best Heroes to Join Bear Trap Rallies",
    joinerIntro:
      "When joining someone else's rally, only the 1st skill of your leftmost (Slot 1) hero counts (up to 4 buffs per rally). Use 1 : 1 : 8 or 0 : 2 : 8 if you have enough Marksmen.",
    joiners: [
      "Jessie — +25% Damage (Skill 1) · Essential for every player",
      "Jasser — +25% Damage (Skill 1) · Top-tier damage booster",
      "Seo-yoon — +25% Attack (Skill 1) · Easy F2P upgrade",
      "Jeronimo — +25% Damage (Skill 1) · Great when not leading a rally",
      "Reina (Gen 4) / Bradley (Gen 7) — Strong alternatives when main slots are full",
    ],
    avoidLabel: "Never use in Slot 1:",
    avoidText: "Gina, Cloris, Eugene, Charlie, Smith, Sergey, and Patrick — their skills give zero Bear damage buffs.",
    tipsBadge: "Tips & Prep",
    checklistTitle: "5-Minute Pre-Trap Checklist",
    checklist: [
      "Activate Pet Skills (Attack, Lethality, and Rally Capacity).",
      "Use a 10% or 20% Attack & Lethality City Bonus if pushing for rank.",
      "Recall all gathering marches before the Bear Trap opens.",
      "Save 1 march slot to host your own rally and use the rest to join nearby Whales.",
      "Save a 1 : 1 : 8 troop preset (10% Inf · 10% Lan · 80% Mrk) for fast joining.",
    ],
  },
  id: {
    whaleBadge: "Whale / Spender",
    whaleTitle: "Whale Hero Rekomendasi",
    f2pBadge: "F2P / Low Spender",
    f2pTitle: "F2P Hero Rekomendasi",
    ratioLabel: "Ratio",
    joinerBadge: "Panduan Rally Joiner",
    joinerTitle: "Hero Terbaik untuk Join Rally Bear Trap",
    joinerIntro:
      "Saat bergabung ke rally orang lain, hanya Skill ke-1 dari Hero pertama (paling kiri) yang dihitung (maksimal 4 buff per rally). Gunakan ratio 1 : 1 : 8 atau 0 : 2 : 8 jika Marksman cukup.",
    joiners: [
      "Jessie — +25% Damage (Skill 1) · Wajib untuk semua pemain",
      "Jasser — +25% Damage (Skill 1) · Salah satu joiner terkuat",
      "Seo-yoon — +25% Attack (Skill 1) · Mudah dinaikkan gratis",
      "Jeronimo — +25% Damage (Skill 1) · Jika tidak sedang memimpin rally",
      "Reina (Gen 4) / Bradley (Gen 7) — Alternatif bagus bila slot lain penuh",
    ],
    avoidLabel: "Hindari di Slot 1:",
    avoidText: "Gina, Cloris, Eugene, Charlie, Smith, Sergey, dan Patrick — skill mereka tidak memberi buff damage Bear Hunt.",
    tipsBadge: "Tips & Persiapan",
    checklistTitle: "Checklist 5 Menit Sebelum Trap",
    checklist: [
      "Aktifkan Pet Skills (Attack, Lethality, dan Rally Capacity).",
      "Gunakan buff kota 10% / 20% Attack & Lethality jika mengejar peringkat.",
      "Tarik pulang semua pasukan gathering sebelum Bear Trap dibuka.",
      "Simpan 1 slot march untuk membuka rally sendiri, sisanya untuk join rally Whale terdekat.",
      "Atur preset pasukan 1 : 1 : 8 (10% Inf · 10% Lan · 80% Mrk) agar cepat klik saat rally muncul.",
    ],
  },
  ko: {
    whaleBadge: "핵과금 / 랠리장",
    whaleTitle: "과금러 추천 영웅",
    f2pBadge: "무과금 / 소과금",
    f2pTitle: "무과금 추천 영웅",
    ratioLabel: "비율",
    joinerBadge: "집결 참여 가이드",
    joinerTitle: "곰 사냥 집결 참여 추천 영웅",
    joinerIntro:
      "다른 사람의 집결에 참여할 때는 첫 번째 영웅(맨 왼쪽)의 1번 스킬만 적용됩니다 (집결당 최대 4개). 궁병이 충분하면 1 : 1 : 8 또는 0 : 2 : 8 비율을 사용하세요.",
    joiners: [
      "제시 (Jessie) — 피해량 +25% (1스킬) · 모든 유저 필수",
      "자세르 (Jasser) — 피해량 +25% (1스킬) · 최상위 버프 영웅",
      "서윤 (Seo-yoon) — 공격력 +25% (1스킬) · 무과금 육성 추천",
      "제로니모 (Jeronimo) — 피해량 +25% (1스킬) · 랠리장이 아닐 때 사용",
      "레이나 (4세대) / 브래들리 (7세대) — 다른 영웅이 부족할 때 대체 가능",
    ],
    avoidLabel: "1번 슬롯 금지:",
    avoidText: "지나, 클로리스, 유진, 찰리, 스미스, 세르게이, 패트릭 — 곰 사냥 피해 버프가 없습니다.",
    tipsBadge: "팁 & 준비사항",
    checklistTitle: "곰 사냥 5분 전 체크리스트",
    checklist: [
      "펫 스킬 활성화 (공격력, 파괴력, 집결 수용량).",
      "순위권 도전 시 도시 공격력/파괴력 10%~20% 버프 사용.",
      "시작 전 채집 중인 모든 부대를 복귀시키세요.",
      "1부대는 본인 집결용으로 남기고 나머지는 고투력 집결에 참여하세요.",
      "빠른 참여를 위해 1 : 1 : 8 부대 프리셋을 미리 저장하세요.",
    ],
  },
  tr: {
    whaleBadge: "Balina / Lider",
    whaleTitle: "Balina Hero Önerileri",
    f2pBadge: "F2P / Düşük Bütçe",
    f2pTitle: "F2P Hero Önerileri",
    ratioLabel: "Oran",
    joinerBadge: "Ralli Katılım Rehberi",
    joinerTitle: "Ayı Tuzağı Rallisine Katılım için En İyi Herolar",
    joinerIntro:
      "Başkasının rallisine katılırken yalnızca en soldaki 1. heronun 1. yeteneği sayılır (ralli başına en fazla 4 güçlendirme). Yeterli Nişancınız varsa 1 : 1 : 8 veya 0 : 2 : 8 oranını kullanın.",
    joiners: [
      "Jessie — +%25 Hasar (Yetenek 1) · Her oyuncu için zorunlu",
      "Jasser — +%25 Hasar (Yetenek 1) · En güçlü hasar artırıcı",
      "Seo-yoon — +%25 Saldırı (Yetenek 1) · Ücretsiz geliştirmesi kolay",
      "Jeronimo — +%25 Hasar (Yetenek 1) · Ralli lideri değilken harika",
      "Reina (Gen 4) / Bradley (Gen 7) — Ana slotlar doluyken iyi alternatif",
    ],
    avoidLabel: "1. Slotta Asla Kullanmayın:",
    avoidText: "Gina, Cloris, Eugene, Charlie, Smith, Sergey ve Patrick — ayı hasar bonusu vermezler.",
    tipsBadge: "İpuçları & Hazırlık",
    checklistTitle: "Tuzaktan 5 Dakika Önce Kontrol Listesi",
    checklist: [
      "Evcil Hayvan (Pet) yeteneklerini aktifleştirin (Saldırı, Ölümcüllük, Ralli Kapasitesi).",
      "Sıralama hedefliyorsanız %10 veya %20 Şehir Saldırı/Ölümcüllük bonusu açın.",
      "Başlamadan önce toplamadaki tüm birlikleri geri çağırın.",
      "Kendi rallinizi açmak için 1 yürüyüş ayırın, kalanlarla en yakın balinalara katılın.",
      "Hızlı katılım için 1 : 1 : 8 birlik ön ayarını kaydedin.",
    ],
  },
  zh: {
    whaleBadge: "高战 / 车头",
    whaleTitle: "高战车头英雄推荐",
    f2pBadge: "零氪 / 微氪",
    f2pTitle: "平民玩家英雄推荐",
    ratioLabel: "兵种比例",
    joinerBadge: "打熊车身指南",
    joinerTitle: "加入打熊集结最佳车身英雄",
    joinerIntro:
      "加入他人集结时，仅计算最左侧第一位英雄的1技能（每次集结最多生效4个增益）。射手充足时推荐使用 1 : 1 : 8 或 0 : 2 : 8。",
    joiners: [
      "杰西 (Jessie) — +25% 伤害 (1技能) · 人手必备",
      "杰塞尔 (Jasser) — +25% 伤害 (1技能) · 顶级增伤车身",
      "书允 (Seo-yoon) — +25% 攻击力 (1技能) · 零氪易培养",
      "赫罗尼莫 (Jeronimo) — +25% 伤害 (1技能) · 不当车头时使用",
      "玲奈 (4代) / 布拉德利 (7代) — 常用英雄被占用时的优质替代",
    ],
    avoidLabel: "禁止放一号位:",
    avoidText: "吉娜、克劳瑞斯、尤金、查理、史密斯、谢尔盖、帕特里克 — 对打熊无任何伤害加成。",
    tipsBadge: "技巧与准备",
    checklistTitle: "开熊前5分钟准备清单",
    checklist: [
      "开启宠物技能（攻击、穿透力、集结容量）。",
      "冲榜时开启 10% 或 20% 城镇攻击/穿透增益。",
      "开熊前召回所有外出采集的部队。",
      "保留1队自己开集结，其余队列全部加入附近高战车头的集结。",
      "提前保存 1 : 1 : 8 编队预设，方便快速抢车位。",
    ],
  },
};

const EXTS = [".jpeg", ".png", ".jpg", ".webp"];

function HeroPortrait({ hero }: { hero: HeroPick }) {
  const base = hero.image.replace(/\.[a-z0-9]+$/i, "");
  const initialCandidates = [hero.image, ...EXTS.map((ext) => `${base}${ext}`)].filter(
    (v, i, arr) => arr.indexOf(v) === i,
  );
  const [attempt, setAttempt] = useState(0);
  const accent = troopColor[hero.troop];
  const src = attempt < initialCandidates.length ? initialCandidates[attempt] : null;

  return (
    <div className="hero-pick-card" style={{ ["--hero-accent" as string]: accent }}>
      <div className="hero-pick-card__frame">
        {src ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            alt={hero.name}
            className="hero-pick-card__img"
            onError={() => setAttempt((a) => a + 1)}
          />
        ) : (
          <div className="hero-pick-card__fallback" aria-hidden="true">
            <span>{hero.name.slice(0, 2).toUpperCase()}</span>
          </div>
        )}
      </div>
      <div className="hero-pick-card__meta">
        <strong>{hero.name}</strong>
        <span className="badge" style={{ ["--badge" as string]: accent }}>{hero.troop}</span>
      </div>
    </div>
  );
}

export function BearHuntGuide({ locale = "en" }: { locale?: Locale }) {
  const t = copy[locale] ?? copy.en;
  const [idx, setIdx] = useState(9);
  const current = BEAR_HUNT_GENS[idx];

  const prev = () => setIdx((i) => (i > 0 ? i - 1 : BEAR_HUNT_GENS.length - 1));
  const next = () => setIdx((i) => (i < BEAR_HUNT_GENS.length - 1 ? i + 1 : 0));

  return (
    <div className="stack" style={{ ["--stack-gap" as string]: "2rem" }}>
      {/* 1. Interactive Generation Slider */}
      <section className="card stack" style={{ ["--stack-gap" as string]: "1.5rem" }} aria-label="Rally Leader Recommendations by Generation">
        <div className="gen-slider-head">
          <div className="gen-slider-nav">
            <button type="button" className="gen-arrow" onClick={prev} aria-label="Previous generation">
              ‹
            </button>
            <div className="gen-slider-title">
              <strong>{current.label}</strong>
              <span className="muted text-sm">{current.age}</span>
            </div>
            <button type="button" className="gen-arrow" onClick={next} aria-label="Next generation">
              ›
            </button>
          </div>

          <div className="alliance-tabs" role="tablist" aria-label="Select hero generation">
            {BEAR_HUNT_GENS.map((g, i) => (
              <button
                key={g.gen}
                type="button"
                role="tab"
                aria-selected={i === idx}
                className={`alliance-tab ${i === idx ? "is-active" : ""}`}
                onClick={() => setIdx(i)}
                style={{ minBlockSize: "34px", padding: "0.25rem 0.65rem" }}
              >
                G{g.gen}
              </button>
            ))}
          </div>
        </div>

        {/* Whale Hero Recommendations */}
        <div className="hero-tier-block">
          <div className="cluster" style={{ justifyContent: "space-between", marginBlockEnd: "1rem" }}>
            <div>
              <span className="badge badge--gold">{t.whaleBadge}</span>
              <h2 style={{ fontSize: "var(--fs-h3)", marginBlockStart: "0.35rem" }}>
                {t.whaleTitle} · {current.label}
              </h2>
            </div>
            <div className="ratio-pill">
              <span className="ratio-pill__main">{t.ratioLabel} {current.whale.ratio}</span>
              <span className="muted text-sm">{current.whale.ratioNote}</span>
            </div>
          </div>
          <div className="hero-picks-grid">
            {current.whale.heroes.map((hero) => (
              <HeroPortrait key={`${current.gen}-w-${hero.name}`} hero={hero} />
            ))}
          </div>
        </div>

        {/* F2P Hero Recommendations */}
        <div className="hero-tier-block">
          <div className="cluster" style={{ justifyContent: "space-between", marginBlockEnd: "1rem" }}>
            <div>
              <span className="badge badge--success">{t.f2pBadge}</span>
              <h2 style={{ fontSize: "var(--fs-h3)", marginBlockStart: "0.35rem" }}>
                {t.f2pTitle} · {current.label}
              </h2>
            </div>
            <div className="ratio-pill">
              <span className="ratio-pill__main">{t.ratioLabel} {current.f2p.ratio}</span>
              <span className="muted text-sm">{current.f2p.ratioNote}</span>
            </div>
          </div>
          <div className="hero-picks-grid">
            {current.f2p.heroes.map((hero) => (
              <HeroPortrait key={`${current.gen}-f-${hero.name}`} hero={hero} />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Best Joiners (Text-focused) & Checklist */}
      <div className="split">
        <article className="card stack" style={{ ["--stack-gap" as string]: "0.9rem" }}>
          <span className="badge badge--fire" style={{ inlineSize: "fit-content" }}>{t.joinerBadge}</span>
          <h2 style={{ fontSize: "var(--fs-h3)" }}>{t.joinerTitle}</h2>
          <p className="muted text-sm">{t.joinerIntro}</p>

          <ul className="checklist">
            {t.joiners.map((line) => (
              <li key={line}><Icon name="check" size={16} /> <span>{line}</span></li>
            ))}
          </ul>

          <p className="alert alert--error text-sm" style={{ marginBlockStart: "0.25rem" }}>
            <strong>{t.avoidLabel}</strong> {t.avoidText}
          </p>
        </article>

        <article className="card stack" style={{ ["--stack-gap" as string]: "0.9rem" }}>
          <span className="badge" style={{ inlineSize: "fit-content" }}>{t.tipsBadge}</span>
          <h2 style={{ fontSize: "var(--fs-h3)" }}>{t.checklistTitle}</h2>
          <ul className="checklist">
            {t.checklist.map((item) => (
              <li key={item}><Icon name="check" size={16} /> <span>{item}</span></li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  );
}
