import { describe, expect, it } from 'vitest';
import {
  calculateAuthoritativeOrderTotals,
  calculatePartnerCommissionSplit,
  computeCompliantDiscountBadge,
  isWithinIstOperatingWindow,
  validateUnifiedCartSources,
} from '../../packages/business-rules/src/index.js';
import { updateProfileSchema } from '../../packages/validation/src/index.js';
import type { CartItemInput } from '../../packages/domain-types/src/index.js';

const ownedSnack: CartItemInput = {
  variantId: '66666666-6666-4666-8666-666666666601',
  sellerId: '11111111-1111-4111-8111-111111111101',
  partnerId: null,
  fulfillmentSource: 'NIGHTBITE_STOCK',
  title: 'Kettle Masala Chips',
  quantity: 2,
  unitPricePaise: 4500,
  mrpPaise: 5000,
  gstRateBps: 1200,
  taxClassification: 'PACKAGED_GOODS_GST',
};

const canteenA: CartItemInput = {
  variantId: '66666666-6666-4666-8666-666666666605',
  sellerId: '11111111-1111-4111-8111-111111111102',
  partnerId: '22222222-2222-4222-8222-222222222201',
  fulfillmentSource: 'CANTEEN_FRESH',
  title: 'Paneer Wrap',
  quantity: 1,
  unitPricePaise: 11900,
  mrpPaise: 11900,
  gstRateBps: 500,
  taxClassification: 'ECO_SEC_9_5_RESTAURANT',
};

const canteenB: CartItemInput = {
  ...canteenA,
  variantId: '66666666-6666-4666-8666-666666666699',
  sellerId: '11111111-1111-4111-8111-111111111199',
  partnerId: '22222222-2222-4222-8222-222222222299',
};

describe('NIGHTBITE Business Rules & Validation', () => {
  it('allows owned stock + 1 canteen partner (2 pickup points)', () => {
    const res = validateUnifiedCartSources([ownedSnack, canteenA]);
    expect(res.valid).toBe(true);
    expect(res.pickupPointCount).toBe(2);
    expect(res.partnerIds).toHaveLength(1);
  });

  it('rejects mixing 2 different canteen partners in one cart', () => {
    const res = validateUnifiedCartSources([ownedSnack, canteenA, canteenB]);
    expect(res.valid).toBe(false);
    expect(res.errorCode).toBe('MAX_CANTEEN_PARTNERS_EXCEEDED');
  });

  it('calculates authoritative integer paise totals & separates taxes', () => {
    const pricing = calculateAuthoritativeOrderTotals({
      items: [ownedSnack, canteenA],
      deliveryFeePaise: 1500,
      discountPaise: 0,
    });
    expect(pricing.subtotalPaise).toBe(9000 + 11900);
    expect(pricing.deliveryFeePaise).toBe(1500);
    expect(pricing.totalPayablePaise).toBe(20900 + Math.round((11900 * 500) / 10000) + 1500);
  });

  it('splits partner commission at configurable 12% (1200 bps)', () => {
    const split = calculatePartnerCommissionSplit(10000, 1200);
    expect(split.commissionPaise).toBe(1200);
    expect(split.partnerNetPayablePaise).toBe(8800);
  });

  it('prevents fake discounts above 30-day lowest prior price', () => {
    const fake = computeCompliantDiscountBadge(5000, 4500);
    expect(fake.hasGenuineReduction).toBe(false);
    const genuine = computeCompliantDiscountBadge(4500, 5000);
    expect(genuine.hasGenuineReduction).toBe(true);
    expect(genuine.percentOff).toBe(10);
  });

  it('checks Asia/Kolkata operating hours (18:30-22:30)', () => {
    // 19:30 IST = 14:00 UTC
    expect(isWithinIstOperatingWindow(new Date('2026-12-11T14:00:00Z'), '18:30', '22:30')).toBe(true);
    // 15:00 IST = 09:30 UTC
    expect(isWithinIstOperatingWindow(new Date('2026-12-11T09:30:00Z'), '18:30', '22:30')).toBe(false);
  });

  it('rejects mass assignment fields on profile update', () => {
    const parsed = updateProfileSchema.safeParse({ fullName: 'Student', role: 'super_admin' });
    expect(parsed.success).toBe(false);
  });
});
