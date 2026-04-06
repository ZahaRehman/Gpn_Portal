// New billing model calculations

export const BILLING_CONFIG = {
  SETUP_FEE: 320,
  BASE_FEE: 165,
  INCLUDED_LISTINGS: 50,
  
  // Progressive marginal rates for overage
  TIERS: [
    { min: 51, max: 200, rate: 1.50 },
    { min: 201, max: 1000, rate: 0.80 },
    { min: 1001, max: 5000, rate: 0.50 },
    { min: 5001, max: Infinity, rate: 0.40 },
  ]
};

export interface BillingBreakdown {
  baseFee: number;
  includedListings: number;
  currentListings: number;
  overage: number;
  overageCharges: number;
  totalMonthly: number;
  tierBreakdown: Array<{
    tier: string;
    listingsInTier: number;
    rate: number;
    amount: number;
  }>;
  currentTier: string;
}

export const calculateBilling = (listingCount: number): BillingBreakdown => {
  const { BASE_FEE, INCLUDED_LISTINGS, TIERS } = BILLING_CONFIG;
  
  // If no listings, no charges
  if (listingCount === 0) {
    return {
      baseFee: 0,
      includedListings: INCLUDED_LISTINGS,
      currentListings: 0,
      overage: 0,
      overageCharges: 0,
      totalMonthly: 0,
      tierBreakdown: [],
      currentTier: 'No Active Listings'
    };
  }
  
  const overage = Math.max(listingCount - INCLUDED_LISTINGS, 0);
  const tierBreakdown: BillingBreakdown['tierBreakdown'] = [];
  let overageCharges = 0;
  let currentTier = 'Base (up to 50)';
  
  if (overage > 0) {
    let remainingOverage = overage;
    
    for (const tier of TIERS) {
      if (remainingOverage <= 0) break;
      
      const tierStart = tier.min - INCLUDED_LISTINGS - 1;
      const tierEnd = tier.max === Infinity ? Infinity : tier.max - INCLUDED_LISTINGS;
      const tierCapacity = tier.max === Infinity ? remainingOverage : Math.min(tier.max - tier.min + 1, tierEnd - tierStart);
      
      const listingsInThisTier = Math.min(remainingOverage, tierCapacity);
      
      if (listingsInThisTier > 0) {
        const amount = listingsInThisTier * tier.rate;
        overageCharges += amount;
        
        const tierLabel = tier.max === Infinity 
          ? `${tier.min}+ listings` 
          : `${tier.min}-${tier.max} listings`;
          
        tierBreakdown.push({
          tier: tierLabel,
          listingsInTier: listingsInThisTier,
          rate: tier.rate,
          amount
        });
        
        currentTier = tierLabel;
        remainingOverage -= listingsInThisTier;
      }
    }
  }
  
  return {
    baseFee: BASE_FEE,
    includedListings: INCLUDED_LISTINGS,
    currentListings: listingCount,
    overage,
    overageCharges: Math.round(overageCharges * 100) / 100,
    totalMonthly: BASE_FEE + Math.round(overageCharges * 100) / 100,
    tierBreakdown,
    currentTier: listingCount <= INCLUDED_LISTINGS ? 'Base (up to 50)' : currentTier
  };
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(amount);
};
