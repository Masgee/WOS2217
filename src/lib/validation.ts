import { z } from "zod";

/** Shared validation schemas — used by API routes and (optionally) forms. */

export const transferSchema = z.object({
  playerName: z.string().trim().min(2).max(40),
  playerId: z.string().trim().regex(/^\d{6,12}$/, "Player ID must be 6–12 digits"),
  currentState: z.coerce.number().int().min(1).max(9999),
  powerM: z.coerce.number().min(0).max(100000),
  furnaceLevel: z.string().trim().min(1).max(10),
  desiredAlliance: z.string().trim().max(10).optional().or(z.literal("")),
  discord: z.string().trim().max(40).optional().or(z.literal("")),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
});
export type TransferInput = z.infer<typeof transferSchema>;

export const announcementSchema = z.object({
  title: z.string().min(3).max(120),
  body: z.string().min(3).max(5000),
  level: z.enum(["info", "important", "event", "svs"]).default("info"),
  pinned: z.boolean().default(false),
  author: z.string().max(40).optional(),
});

export const allianceSchema = z.object({
  tag: z.string().min(2).max(5),
  name: z.string().min(2).max(40),
  rank: z.number().int().positive().optional(),
  leader: z.string().min(1).max(40),
  contact: z.string().max(60).optional(),
  language: z.string().max(40).default("English"),
  timezone: z.string().max(20).default("UTC"),
  powerM: z.number().min(0).default(0),
  napMember: z.boolean().default(true),
  recruiting: z.boolean().default(false),
  minFurnace: z.string().max(10).optional(),
  description: z.string().max(1000).optional(),
  bannerColor: z.string().regex(/^#[0-9a-fA-F]{6}$/).default("#5ec8ff"),
});

export const eventSchema = z.object({
  title: z.string().min(2).max(80),
  category: z.enum(["state", "svs", "alliance", "castle", "other"]).default("state"),
  startsAt: z.coerce.date(),
  durationMin: z.number().int().positive().default(60),
  recurrence: z.enum(["none", "daily", "every2days", "weekly", "biweekly", "monthly"]).default("none"),
  description: z.string().max(1000).optional(),
  allianceId: z.number().int().optional(),
});
