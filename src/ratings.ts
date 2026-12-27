export type PoolRating = { average: number; count: number };
export type PoolRatings = ReadonlyMap<string, PoolRating>;

const endpoint = "https://voltura.se/swim/swim-ratings.php";
const voterKey = "voltura-swim-rating-voter";
const votePrefix = "voltura-swim-rating:";
const voteKey = (id: string) => votePrefix + id;
export const isRatingChange = (key: string | null) => key === null || key.startsWith(votePrefix);

function isRating(value: unknown): value is PoolRating {
  if (!value || typeof value !== "object") return false;
  const { count, average } = value as Partial<PoolRating>;
  return typeof count === "number" && Number.isSafeInteger(count) && count >= 0 &&
    typeof average === "number" && (count === 0 ? average === 0 : average >= 1 && average <= 5);
}

export async function fetchPoolRatings(revalidate = false): Promise<PoolRatings> {
  const response = await fetch(endpoint, { cache: revalidate ? "reload" : "default", signal: AbortSignal.timeout(9000) });
  if (!response.ok) throw new Error("Ratings unavailable");
  const { ratings } = await response.json() as { ratings?: unknown };
  if (!ratings || typeof ratings !== "object" || Array.isArray(ratings)) throw new Error("Invalid ratings");
  const entries = Object.entries(ratings).filter((entry): entry is [string, PoolRating] => isRating(entry[1]));
  return new Map(entries);
}

export function myPoolRating(id: string) {
  try {
    const stored = Number(localStorage.getItem(voteKey(id)));
    if (Number.isInteger(stored) && stored >= 1 && stored <= 5) return stored;
  } catch {}
  return null;
}

export async function savePoolRating(id: string, stars: number | null): Promise<PoolRating> {
  let voter = localStorage.getItem(voterKey);
  if (!voter || !/^[a-f0-9]{64}$/u.test(voter)) {
    voter = Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, "0")).join("");
    localStorage.setItem(voterKey, voter);
  }
  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ facility: id, voter, stars }),
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new Error("Could not save rating");
  const rating: unknown = await response.json();
  if (!isRating(rating)) throw new Error("Invalid rating response");
  try {
    if (stars === null) localStorage.removeItem(voteKey(id));
    else localStorage.setItem(voteKey(id), String(stars));
  } catch {}
  return rating;
}
