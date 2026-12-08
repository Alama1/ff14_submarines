// ─── Recipes service ──────────────────────────────────────────────────────────

export type PartType = 'Hull' | 'Stern' | 'Bow' | 'Bridge' | 'Materials';

export type WhereToBuy = 'Market' | 'Craft' | 'NPC';

export interface ApiMaterial {
  id: string;
  name: string;
  itemId: number | null;
  desiredQuantity: number;
  currentStock: number;
  marketPrice: number | null;
  myPrice: number | null;
  npcPrice: number | null;
  whereToBuy: WhereToBuy;
  category: 'crafting' | 'repair';
  updatedAt: string;
}

export interface ApiPartMaterial {
  id: number;
  quantity: number;
  material: ApiMaterial;
}

export interface ApiSubmarinePart {
  id: string;
  name: string;
  itemId: number | null;
  partType: PartType;
  className: string;
  classKey: string;
  isModified: boolean;
  price: number;
  stock: number;
  desiredStock: number;
  updatedAt: string;
  materials?: ApiPartMaterial[];
}

// ─── Orders service ───────────────────────────────────────────────────────────

export interface ApiDiscount {
  id: string;
  threshold: number;
  discountPercent: string;
}

export interface ApiCrafterDiscount {
  id: string;
  threshold: number;
  discountPercent: string;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'in_progress'
  | 'finished'
  | 'fulfilled'
  | 'cancelled';

export interface ApiOrderItem {
  id: number;
  partName: string;
  partType: PartType | string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  buildName: string | null;
  part?: ApiSubmarinePart;
}

export interface ApiOrder {
  id: string;
  orderCode: string;
  clientName: string;
  contactInfo: string | null;
  rawText: string | null;
  subtotal: number;
  discountPct: string;
  discountAmt: number;
  discountSource?: 'bulk' | 'promo' | null;
  promoCode?: string | null;
  total: number;
  status: OrderStatus;
  notes: string | null;
  fulfillmentDt: string | null;
  confirmedAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: ApiOrderItem[];
}

export interface CreateOrderItemDto {
  partId: string;
  quantity: number;
  buildName?: string;
}

export interface CreateOrderDto {
  clientName: string;
  isAnonymous?: boolean;
  contactInfo?: string;
  notes?: string;
  fulfillmentDt?: string;
  promoCode?: string;
  items: CreateOrderItemDto[];
}

// ─── Promo (discount) codes ───────────────────────────────────────────────────

export type PromoCodeType = 'flat' | 'percent';

export type PromoCodeRejectionReason = 'not_found' | 'not_started' | 'expired' | 'exhausted';

export interface PromoCodeInfo {
  code: string;
  discountType: PromoCodeType;
  discountValue: string | number;
  maxUses: number;
  usedCount: number;
  activeFrom: string | null;
  activeUntil: string | null;
}

export interface PromoCodeValidation {
  valid: boolean;
  reason?: PromoCodeRejectionReason;
  message?: string;
  code?: PromoCodeInfo;
  discountAmt?: number;
}

export interface InProgressOrder {
  id: string;
  orderCode: string;
  clientName: string;
  contactInfo: string | null;
  notes: string | null;
  confirmedAt: string | null;
  createdAt: string;
  items: Array<{
    partId: string;
    partName: string;
    partType: string | null;
    buildName: string | null;
    quantity: number;
    /** Optional: absent from localStorage snapshots cached before this field existed. */
    deliveredQuantity?: number;
    /** quantity − deliveredQuantity — units still owed by the build. */
    remaining?: number;
    stock: number;
    unitPrice: number;
    lineTotal: number;
  }>;
}

// ─── Craft claims (inventory service) ────────────────────────────────────────

export type CraftClaimStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface ApiCraftClaimItem {
  id: number;
  materialId: string | null;
  materialName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface ApiCraftClaim {
  id: string;
  claimCode: string;
  nickname: string;
  status: CraftClaimStatus;
  subtotal: number;
  bonusPct: number | string;
  bonusAmount: number;
  total: number;
  confirmedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
  items: ApiCraftClaimItem[];
}

export interface CreateCraftClaimDto {
  nickname: string;
  items: Array<{ materialId: string; quantity: number }>;
  /** Trusted-crafter access code — a match makes the claim instantly confirmed. */
  accessCode?: string;
  /** The crafter's open basket code — items are appended to it instead of starting a new claim. */
  claimCode?: string;
}

// ─── Inventory service ────────────────────────────────────────────────────────

export interface ApiClaim {
  id?: number;
  claimedFor: string;
  quantity: number;
}

export interface ApiMissingMaterial {
  id: string;
  name: string;
  itemId: number | null;
  currentStock: number;
  desiredQuantity: number;
  deficit: number;
  whereToBuy: WhereToBuy;
  category: 'crafting' | 'repair';
  updatedAt: string;
  claimed: number;
  remaining: number;
  /** Raw materials demanded by active orders. */
  orderNeeded?: number;
  /** Shortfall for active orders, after current stock. */
  orderMissing?: number;
  /** deficit + orderMissing — total the workshop needs gathered. */
  totalMissing?: number;
  claims: ApiClaim[];
}

// ─── Prices service ───────────────────────────────────────────────────────────

export interface ApiPriceEntry {
  id: string;
  name: string;
  itemId: number | null;
  marketPrice: number | null;
  myPrice: number | null;
  npcPrice: number | null;
  effectivePrice: number | null;
  whereToBuy: WhereToBuy;
  updatedAt: string;
}

export interface ApiPriceSettings {
  world: string;
  source: string;
}

// ─── About / stats ────────────────────────────────────────────────────────────

export interface ApiAboutStats {
  generatedAt: string;
  tracking: {
    firstOrderAt: string | null;
    lastOrderAt: string | null;
    lastFulfilledAt: string | null;
  };
  orders: {
    total: number;
    byStatus: Record<OrderStatus, number>;
    active: number;
    fulfilled: number;
    uniqueClients: number;
    revenue: number;
    discountsGiven: number;
  };
  crafting: {
    fulfilledParts: number;
    activeParts: number;
    allTimeParts: number;
  };
  precrafts: {
    worth: number;
  };
  recentlyCompleted: Array<{
    clientName: string;
    items: Array<{ partName: string; quantity: number }>;
    subtotal: number;
    total: number;
    fulfilledAt: string;
  }>;
  fulfillmentTime: {
    orderCount: number;
    p25Ms: number;
    medianMs: number;
    p75Ms: number;
    p90Ms: number;
    avgMs: number;
  } | null;
  topParts: Array<{ name: string; quantity: number }>;
}

export interface ApiNewsItem {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  accentColor: string | null;
  active: boolean;
  sortOrder: number;
}
