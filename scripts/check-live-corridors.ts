const api = process.env.API_URL ?? "http://localhost:4000";
const response = await fetch(`${api}/v1/markets`);
if (!response.ok) throw new Error(`API returned ${response.status}`);
const data = await response.json() as { markets: Array<{ countryCode: string; mode: string; configured: boolean; reason?: string }> };
for (const market of data.markets) {
  console.log(`${market.countryCode}: ${market.mode}${market.reason ? ` — ${market.reason}` : ""}`);
}
