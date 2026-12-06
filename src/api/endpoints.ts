import { apiGet, apiPost } from './client';
import {
  ApiAboutStats,
  ApiCrafterDiscount,
  ApiCraftClaim,
  ApiDiscount,
  ApiMissingMaterial,
  ApiNewsItem,
  ApiOrder,
  ApiPriceEntry,
  ApiPriceSettings,
  ApiSubmarinePart,
  CreateCraftClaimDto,
  CreateOrderDto,
  InProgressOrder,
  PromoCodeValidation,
} from './types';
import {
  getCache,
  setCache,
  CACHE_KEY_RECIPES,
  CACHE_KEY_DISCOUNTS,
  CACHE_KEY_CRAFTER_DISCOUNTS,
  CACHE_KEY_MISSING,
  CACHE_KEY_PRICES,
  CACHE_KEY_PRICE_SETTINGS,
  CACHE_KEY_IN_PROGRESS,
  CACHE_KEY_ABOUT_STATS,
  CACHE_KEY_NEWS,
  RECIPES_TTL,
  DISCOUNTS_TTL,
  CRAFTER_DISCOUNTS_TTL,
  MISSING_TTL,
  PRICES_TTL,
  PRICE_SETTINGS_TTL,
  IN_PROGRESS_TTL,
  ABOUT_STATS_TTL,
  NEWS_TTL,
} from '../cache';

// ─── Recipes / parts ──────────────────────────────────────────────────────────

export async function fetchSubmarineParts(bypassCache = false): Promise<ApiSubmarinePart[]> {
  if (!bypassCache) {
    const cached = getCache<ApiSubmarinePart[]>(CACHE_KEY_RECIPES, RECIPES_TTL);
    if (cached) return cached;
  }
  const parts = await apiGet<ApiSubmarinePart[]>('/recipes');
  setCache(CACHE_KEY_RECIPES, parts);
  return parts;
}

// ─── Discounts ────────────────────────────────────────────────────────────────

export async function fetchDiscounts(bypassCache = false): Promise<ApiDiscount[]> {
  if (!bypassCache) {
    const cached = getCache<ApiDiscount[]>(CACHE_KEY_DISCOUNTS, DISCOUNTS_TTL);
    if (cached) return cached;
  }
  const discounts = await apiGet<ApiDiscount[]>('/discounts');
  setCache(CACHE_KEY_DISCOUNTS, discounts);
  return discounts;
}

// ─── Crafter bulk bonuses ─────────────────────────────────────────────────────

export async function fetchCrafterDiscounts(bypassCache = false): Promise<ApiCrafterDiscount[]> {
  if (!bypassCache) {
    const cached = getCache<ApiCrafterDiscount[]>(CACHE_KEY_CRAFTER_DISCOUNTS, CRAFTER_DISCOUNTS_TTL);
    if (cached) return cached;
  }
  const discounts = await apiGet<ApiCrafterDiscount[]>('/crafter-discounts');
  setCache(CACHE_KEY_CRAFTER_DISCOUNTS, discounts);
  return discounts;
}

// ─── Orders ───────────────────────────────────────────────────────────────────

/** Creates an order request and returns the created order incl. its confirmation code. */
export function submitOrder(dto: CreateOrderDto): Promise<ApiOrder> {
  return apiPost<ApiOrder>('/orders', dto);
}

/** Checks a promo code against the current order subtotal (not consumed until the order is placed). */
export function validatePromoCode(code: string, subtotal?: number): Promise<PromoCodeValidation> {
  return apiPost<PromoCodeValidation>('/promo-codes/validate', {
    code: code.trim(),
    ...(subtotal !== undefined ? { subtotal } : {}),
  });
}

/** Looks up an order by its public confirmation code, e.g. "SUB-7K9P". */
export function lookupOrder(code: string): Promise<ApiOrder> {
  const normalized = encodeURIComponent(code.trim().toUpperCase());
  return apiGet<ApiOrder>(`/orders/lookup/${normalized}`);
}

export async function fetchInProgressOrders(bypassCache = false): Promise<InProgressOrder[]> {
  if (!bypassCache) {
    const cached = getCache<InProgressOrder[]>(CACHE_KEY_IN_PROGRESS, IN_PROGRESS_TTL);
    if (cached) return cached;
  }
  const res = await apiGet<{ orders: InProgressOrder[] }>('/orders/in-progress');
  const orders = res.orders ?? [];
  setCache(CACHE_KEY_IN_PROGRESS, orders);
  return orders;
}

// ─── Inventory (missing materials feed) ───────────────────────────────────────

export async function fetchMissingMaterials(bypassCache = false): Promise<ApiMissingMaterial[]> {
  if (!bypassCache) {
    const cached = getCache<ApiMissingMaterial[]>(CACHE_KEY_MISSING, MISSING_TTL);
    if (cached) return cached;
  }
  const res = await apiGet<{ items: ApiMissingMaterial[]; total: number }>(
    '/inventory/missing?limit=200&page=1'
  );
  const items = res.items ?? [];
  setCache(CACHE_KEY_MISSING, items);
  return items;
}

// ─── Craft claims ─────────────────────────────────────────────────────────────

/** Submits a claim request and returns the created claim incl. its code. */
export function submitClaim(dto: CreateCraftClaimDto): Promise<ApiCraftClaim> {
  return apiPost<ApiCraftClaim>('/inventory/claims', dto);
}

/** Looks up a claim by its code, e.g. "CLM-7K9P-A2BC-DEF3". */
export function lookupClaim(code: string): Promise<ApiCraftClaim> {
  const normalized = encodeURIComponent(code.trim().toUpperCase());
  return apiGet<ApiCraftClaim>(`/inventory/claims/lookup/${normalized}`);
}

/** Resolves a trusted access code to the crafter name the admin attached to it. */
export function lookupTrustedCode(code: string): Promise<{ name: string }> {
  const normalized = encodeURIComponent(code.trim().toUpperCase());
  return apiGet<{ name: string }>(`/inventory/claims/trusted/${normalized}`);
}

/** Cancels your own claim by code (allowed while pending or confirmed). */
export function cancelClaim(code: string): Promise<ApiCraftClaim> {
  const normalized = encodeURIComponent(code.trim().toUpperCase());
  return apiPost<ApiCraftClaim>(`/inventory/claims/${normalized}/cancel`, {});
}

/** Marks a confirmed claim as completed by code. */
export function completeClaim(code: string): Promise<ApiCraftClaim> {
  const normalized = encodeURIComponent(code.trim().toUpperCase());
  return apiPost<ApiCraftClaim>(`/inventory/claims/${normalized}/complete`, {});
}

/**
 * The crafter's one open basket: trusted codes resolve it server-side (the same
 * basket on every browser), everyone else via their remembered basket code.
 */
export function fetchBasket(accessCode?: string, claimCode?: string): Promise<ApiCraftClaim | null> {
  const q = new URLSearchParams();
  if (accessCode) q.set('accessCode', accessCode);
  if (claimCode) q.set('claimCode', claimCode);
  return apiGet<{ claim: ApiCraftClaim | null }>(`/inventory/claims/basket?${q}`).then(
    (r) => r.claim ?? null
  );
}

// ─── Prices ───────────────────────────────────────────────────────────────────

export async function fetchPrices(bypassCache = false): Promise<ApiPriceEntry[]> {
  if (!bypassCache) {
    const cached = getCache<ApiPriceEntry[]>(CACHE_KEY_PRICES, PRICES_TTL);
    if (cached) return cached;
  }
  const res = await apiGet<{ items: ApiPriceEntry[]; total: number }>('/prices?limit=500&page=1');
  const items = res.items ?? [];
  setCache(CACHE_KEY_PRICES, items);
  return items;
}

export async function fetchPriceSettings(bypassCache = false): Promise<ApiPriceSettings> {
  if (!bypassCache) {
    const cached = getCache<ApiPriceSettings>(CACHE_KEY_PRICE_SETTINGS, PRICE_SETTINGS_TTL);
    if (cached) return cached;
  }
  const settings = await apiGet<ApiPriceSettings>('/prices/settings');
  setCache(CACHE_KEY_PRICE_SETTINGS, settings);
  return settings;
}

// ─── About (live workshop statistics) ─────────────────────────────────────────

export async function fetchAboutStats(bypassCache = false): Promise<ApiAboutStats> {
  if (!bypassCache) {
    const cached = getCache<ApiAboutStats>(CACHE_KEY_ABOUT_STATS, ABOUT_STATS_TTL);
    if (cached) return cached;
  }
  const stats = await apiGet<ApiAboutStats>('/about');
  setCache(CACHE_KEY_ABOUT_STATS, stats);
  return stats;
}

// ─── News banner (active announcements) ───────────────────────────────────────

export async function fetchActiveNews(bypassCache = false): Promise<ApiNewsItem[]> {
  if (!bypassCache) {
    const cached = getCache<ApiNewsItem[]>(CACHE_KEY_NEWS, NEWS_TTL);
    if (cached) return cached;
  }
  const news = await apiGet<ApiNewsItem[]>('/news');
  setCache(CACHE_KEY_NEWS, news);
  return news;
}
