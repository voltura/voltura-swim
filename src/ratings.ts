export type PoolRating = { average: number; count: number };
export type PoolRatings = ReadonlyMap<string, PoolRating>;

const endpoint = "https://voltura.se/swim/swim-ratings.php";
const voterKey = "voltura-swim-rating-voter";
const votePrefix = "voltura-swim-rating:";
const voteKey = (id: string) => votePrefix + id;
const validVoter = (key: string | null): key is string => key !== null && /^[a-f0-9]{64}$/u.test(key);
const receipts = new Map<string, { voter: string; stars: number | null }>();

// A missing key means the whole storage area was cleared. A new voter alone
// does not change totals until the first vote has been acknowledged.
export function ratingStorageChange({ key, oldValue }: Pick<StorageEvent, "key" | "oldValue">) {
  if (key === null || key === voterKey && oldValue !== null) {
    receipts.clear();
    return null;
  }
  if (!key.startsWith(votePrefix)) return;
  const id = key.slice(votePrefix.length);
  receipts.delete(id);
  return id;
}

function isRating(value: unknown): value is PoolRating {
  if (!value || typeof value !== "object") return false;
  const { count, average } = value as Partial<PoolRating>;
  if (typeof count !== "number" || !Number.isSafeInteger(count) || count < 0 || typeof average !== "number") return false;
  if (count === 0) return average === 0;
  // The endpoint divides an integer star total by the number of votes.
  const points = average * count;
  return average >= 1 && average <= 5 && Math.abs(points - Math.round(points)) <= 8 * Number.EPSILON * count;
}

export async function fetchPoolRatings(revalidate = false) {
  const response = await fetch(endpoint, { cache: revalidate ? "reload" : "default", signal: AbortSignal.timeout(9000) });
  if (!response.ok) throw new Error("Ratings unavailable");
  const { ratings } = await response.json() as { ratings?: unknown };
  if (!ratings || typeof ratings !== "object" || Array.isArray(ratings)) throw new Error("Invalid ratings");
  const usable = new Map<string, PoolRating>();
  const unavailable = new Set<string>();
  for (const [id, rating] of Object.entries(ratings)) {
    if (isRating(rating)) usable.set(id, rating);
    else unavailable.add(id);
  }
  return { ratings: usable, unavailable };
}

export function myPoolRating(id: string) {
  try {
    const voter = localStorage.getItem(voterKey);
    if (!validVoter(voter)) return null;
    const receipt = receipts.get(id);
    if (receipt?.voter === voter) return receipt.stars;
    const stored = localStorage.getItem(voteKey(id));
    if (stored && /^[1-5]$/u.test(stored)) return Number(stored);
  } catch {}
  return null;
}

export async function savePoolRating(id: string, stars: number | null): Promise<PoolRating> {
  let voter = localStorage.getItem(voterKey);
  if (!validVoter(voter)) {
    if (stars === null) throw new Error("Missing voter for rating removal");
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
  if (stars !== null) {
    // All remaining votes must fit between one and five stars.
    const rest = rating.average * rating.count - stars;
    const tolerance = 8 * Number.EPSILON * rating.count;
    if (!rating.count || rest < rating.count - 1 - tolerance || rest > 5 * (rating.count - 1) + tolerance) {
      throw new Error("Rating response excludes this vote");
    }
  }
  try {
    if (localStorage.getItem(voterKey) !== voter) return rating;
    if (stars === null) localStorage.removeItem(voteKey(id));
    else localStorage.setItem(voteKey(id), String(stars));
    receipts.delete(id);
  } catch {
    // The server accepted the vote. Keep it editable when the local quota is full.
    receipts.set(id, { voter, stars });
  }
  return rating;
}
