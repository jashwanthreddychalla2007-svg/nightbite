import type {
  CartItemInput,
  OrderPricingBreakdown,
  Paise,
  PilotAssumptionsConfig,
} from '@nightbite/domain-types';

export const DEFAULT_PILOT_ASSUMPTIONS: PilotAssumptionsConfig = {
  university: 'LPU',
  hostel: 'BH13',
  maxPartnersPerOrder: 1,
  maxPickupPoints: 2,
  defaultCommissionBps: 1200, // 12% configurable assumption
  defaultDeliveryFeePaise: 1500, // ₹15.00
  operatingHours: '18:30-22:30 IST',
  targetAovPaise: 20000, // ₹200.00
  isSyntheticPlanningAssumption: true,
};

export interface CartValidationResult {
  valid: boolean;
  errorCode?: 'EMPTY_CART' | 'MAX_CANTEEN_PARTNERS_EXCEEDED' | 'MAX_PICKUP_POINTS_EXCEEDED' | 'INVALID_PRICE_OR_QTY';
  message?: string;
  partnerIds: string[];
  pickupPointCount: number;
}

/**
 * Enforces the NIGHTBITE unified cart invariant:
 * One order may combine NIGHTBITE-owned inventory + at most `maxPartnersPerOrder` (1) canteen partner,
 * resulting in at most `maxPickupPoints` (2) physical pickup stops.
 */
export function validateUnifiedCartSources(
  items: readonly CartItemInput[],
  config: Pick<PilotAssumptionsConfig, 'maxPartnersPerOrder' | 'maxPickupPoints'> = DEFAULT_PILOT_ASSUMPTIONS,
): CartValidationResult {
  if (items.length === 0) {
    return { valid: false, errorCode: 'EMPTY_CART', message: 'Cart cannot be empty.', partnerIds: [], pickupPointCount: 0 };
  }

  let usesOwnedStock = false;
  const partnerSet = new Set<string>();

  for (const item of items) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0 || !Number.isInteger(item.unitPricePaise) || item.unitPricePaise <= 0) {
      return { valid: false, errorCode: 'INVALID_PRICE_OR_QTY', message: 'Invalid item quantity or unit price.', partnerIds: [], pickupPointCount: 0 };
    }
    if (item.fulfillmentSource === 'NIGHTBITE_STOCK') {
      usesOwnedStock = true;
    } else if (item.partnerId) {
      partnerSet.add(item.partnerId);
    }
  }

  const partnerIds = Array.from(partnerSet);
  if (partnerIds.length > config.maxPartnersPerOrder) {
    return {
      valid: false,
      errorCode: 'MAX_CANTEEN_PARTNERS_EXCEEDED',
      message: `Orders can include fresh meals from at most ${config.maxPartnersPerOrder} canteen partner at a time.`,
      partnerIds,
      pickupPointCount: partnerIds.length + (usesOwnedStock ? 1 : 0),
    };
  }

  const pickupPointCount = partnerIds.length + (usesOwnedStock ? 1 : 0);
  if (pickupPointCount > config.maxPickupPoints) {
    return {
      valid: false,
      errorCode: 'MAX_PICKUP_POINTS_EXCEEDED',
      message: `Maximum ${config.maxPickupPoints} pickup points allowed per order.`,
      partnerIds,
      pickupPointCount,
    };
  }

  return { valid: true, partnerIds, pickupPointCount };
}

/**
 * Computes authoritative server-side totals in integer paise.
 * Retail packaged items include GST inside MRP/selling price; GST breakdown is extracted transparently.
 * Canteen Sec 9(5) items compute 5% GST transparently per tax classification.
 */
export function calculateAuthoritativeOrderTotals(params: {
  items: readonly CartItemInput[];
  deliveryFeePaise: Paise;
  discountPaise: Paise;
  config?: Pick<PilotAssumptionsConfig, 'maxPartnersPerOrder' | 'maxPickupPoints'>;
}): OrderPricingBreakdown {
  const sourceCheck = validateUnifiedCartSources(params.items, params.config);
  if (!sourceCheck.valid) {
    throw new Error(sourceCheck.errorCode ?? 'INVALID_CART');
  }

  let subtotalPaise = 0;
  let taxPaise = 0;

  for (const item of params.items) {
    const lineTotal = item.unitPricePaise * item.quantity;
    subtotalPaise += lineTotal;

    if (item.taxClassification === 'ECO_SEC_9_5_RESTAURANT') {
      // 5% restaurant service GST (500 bps)
      taxPaise += Math.round((lineTotal * item.gstRateBps) / 10000);
    } else if (item.taxClassification === 'PACKAGED_GOODS_GST') {
      // MRP-inclusive packaged goods tax extraction: total * rate / (10000 + rate)
      taxPaise += Math.round((lineTotal * item.gstRateBps) / (10000 + item.gstRateBps));
    }
  }

  const clampedDiscount = Math.min(Math.max(0, Math.trunc(params.discountPaise)), subtotalPaise);
  const deliveryFeePaise = Math.max(0, Math.trunc(params.deliveryFeePaise));
  const restaurantAddonTax = params.items
    .filter((i) => i.taxClassification === 'ECO_SEC_9_5_RESTAURANT')
    .reduce((acc, i) => acc + Math.round((i.unitPricePaise * i.quantity * i.gstRateBps) / 10000), 0);

  const totalPayablePaise = subtotalPaise - clampedDiscount + restaurantAddonTax + deliveryFeePaise;

  return {
    currency: 'INR',
    subtotalPaise,
    discountPaise: clampedDiscount,
    taxPaise,
    deliveryFeePaise,
    totalPayablePaise,
    pickupPointCount: sourceCheck.pickupPointCount,
    partnerIds: sourceCheck.partnerIds,
  };
}

/**
 * Calculates partner commission & net payable without misclassifying partner GMV as NIGHTBITE revenue.
 */
export function calculatePartnerCommissionSplit(grossPartnerPaise: Paise, commissionBps: number): {
  grossPartnerPaise: Paise;
  commissionPaise: Paise;
  partnerNetPayablePaise: Paise;
} {
  if (!Number.isInteger(grossPartnerPaise) || grossPartnerPaise < 0) {
    throw new Error('INVALID_GROSS_AMOUNT');
  }
  if (!Number.isInteger(commissionBps) || commissionBps < 0 || commissionBps > 5000) {
    throw new Error('INVALID_COMMISSION_BPS');
  }
  const commissionPaise = Math.round((grossPartnerPaise * commissionBps) / 10000);
  const partnerNetPayablePaise = grossPartnerPaise - commissionPaise;
  return { grossPartnerPaise, commissionPaise, partnerNetPayablePaise };
}

/**
 * Consumer Protection (E-Commerce) Amendment Rules, 2026 (effective Jan 1, 2027):
 * A discount claim is valid only when sellingPrice < prior30dLowestPaise.
 */
export function computeCompliantDiscountBadge(sellingPricePaise: Paise, prior30dLowestPaise: Paise): {
  hasGenuineReduction: boolean;
  referencePriorPricePaise: Paise;
  savingsPaise: Paise;
  percentOff: number;
} {
  if (sellingPricePaise >= prior30dLowestPaise || prior30dLowestPaise <= 0) {
    return { hasGenuineReduction: false, referencePriorPricePaise: prior30dLowestPaise, savingsPaise: 0, percentOff: 0 };
  }
  const savingsPaise = prior30dLowestPaise - sellingPricePaise;
  const percentOff = Math.floor((savingsPaise * 100) / prior30dLowestPaise);
  return { hasGenuineReduction: true, referencePriorPricePaise: prior30dLowestPaise, savingsPaise, percentOff };
}

/**
 * Checks whether a given UTC Date falls inside an Asia/Kolkata operating window like "18:30" - "22:30".
 */
export function isWithinIstOperatingWindow(now: Date, opensAtHHMM: string, closesAtHHMM: string): boolean {
  const istFormatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const currentHHMM = istFormatter.format(now); // e.g. "19:45"
  return currentHHMM >= opensAtHHMM && currentHHMM <= closesAtHHMM;
}
