function makeCodeStore(storageKey: string) {
  const MAX_CODES = 10;

  const get = (): string[] => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list.filter((c) => typeof c === 'string') : [];
    } catch {
      return [];
    }
  };

  const add = (code: string): void => {
    const normalized = code.trim().toUpperCase();
    if (!normalized) return;
    const list = get().filter((c) => c !== normalized);
    list.unshift(normalized);
    try {
      localStorage.setItem(storageKey, JSON.stringify(list.slice(0, MAX_CODES)));
    } catch {
      /* storage full — non-critical */
    }
  };

  const remove = (code: string): void => {
    const normalized = code.trim().toUpperCase();
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(get().filter((c) => c !== normalized))
      );
    } catch {
      /* non-critical */
    }
  };

  return { get, add, remove };
}

const orderStore = makeCodeStore('ff14_submarine_my_order_codes');

/** Returns the user's recently used order codes, newest first. */
export function getRecentOrderCodes(): string[] {
  return orderStore.get();
}

/** Adds an order code to the front of the recent list (deduplicated, capped). */
export function addRecentOrderCode(code: string): void {
  orderStore.add(code);
}

/** Removes an order code from the recent list. */
export function removeRecentOrderCode(code: string): void {
  orderStore.remove(code);
}

const BASKET_KEY = 'ff14_submarine_claim_basket';

/** The crafter's one open basket code, as remembered by this browser. */
export function getBasketClaimCode(): string | null {
  try {
    const basket = localStorage.getItem(BASKET_KEY);
    if (basket) return basket;
    // Upgrade fallback: the newest entry of the pre-basket "recent claims"
    // list is the crafter's current basket, so open claims survive the move
    // (MyClaims re-saves it as the basket once the server confirms it's open).
    const recent = JSON.parse(localStorage.getItem('ff14_submarine_my_claim_codes') ?? '[]');
    const first = Array.isArray(recent) ? recent[0] : null;
    return typeof first === 'string' && first.trim() ? first.toUpperCase() : null;
  } catch {
    return null;
  }
}

/** Stores the basket code; null forgets it, so the next claim starts a fresh basket. */
export function setBasketClaimCode(code: string | null): void {
  try {
    if (code) localStorage.setItem(BASKET_KEY, code.trim().toUpperCase());
    else localStorage.removeItem(BASKET_KEY);
  } catch {
    /* storage unavailable — non-critical */
  }
}
