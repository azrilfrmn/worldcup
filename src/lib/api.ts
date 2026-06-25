const API_BASE = "https://fixturedownload.com/feed/json";

export async function fetchFromAPI(endpoint: string) {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    next: { revalidate: 300 }, // 5 menit cache
  });

  if (!res.ok) {
    console.error(`API error: ${res.status} ${res.statusText}`);
    return null;
  }

  return res.json();
}

// Ambil semua match World Cup 2026
export async function getMatches() {
  return fetchFromAPI("/fifa-world-cup-2026");
}
