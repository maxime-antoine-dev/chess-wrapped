export const CHESSCOM_BASE = "https://api.chess.com";

export function month2(n: number): string {
  return String(n).padStart(2, "0");
}

export async function fetchMonthlyGames(opts: {
  username: string;
  year: number;
  month: number; // 1..12
  signal?: AbortSignal;
}): Promise<{ games: any[] }> {
  const { username, year, month, signal } = opts;
  const url = `${CHESSCOM_BASE}/pub/player/${encodeURIComponent(
    username
  )}/games/${year}/${month2(month)}`;

  const res = await fetch(url, { signal });
  if (!res.ok) {
    // Chess.com returns 404 for months with no games; treat as empty.
    if (res.status === 404) return { games: [] };
    const text = await res.text().catch(() => "");
    throw new Error(`HTTP ${res.status} for ${url}\n${text}`);
  }

  const json = (await res.json()) as { games: any[] };
  return { games: Array.isArray(json.games) ? json.games : [] };
}
