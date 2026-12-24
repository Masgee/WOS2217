/**
 * Sends rich embed notifications to a Discord channel via DISCORD_WEBHOOK_URL.
 * Safe no-op if DISCORD_WEBHOOK_URL is not configured.
 */

type DiscordEmbed = {
  title: string;
  description?: string;
  color?: number;
  fields?: Array<{ name: string; value: string; inline?: boolean }>;
  footer?: { text: string };
};

export async function sendDiscordWebhook(embed: DiscordEmbed): Promise<void> {
  const url = process.env.DISCORD_WEBHOOK_URL;
  if (!url) return;

  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "State 2217 Hub",
        embeds: [
          {
            ...embed,
            timestamp: new Date().toISOString(),
            footer: embed.footer ?? { text: "Whiteout Survival · State 2217" },
          },
        ],
      }),
    });
  } catch {
    // Never fail the main user request if Discord webhook is unreachable
  }
}
