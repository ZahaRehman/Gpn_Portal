import { useState, useMemo } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, Info, TrendingDown } from "lucide-react";
import { calculateBilling, formatCurrency, BILLING_CONFIG } from "@/utils/billingCalculations";
import { PricingSlabsTable } from "./PricingSlabsTable";

export const BillingCalculator = () => {
  const [listingCount, setListingCount] = useState(50);

  const billing = useMemo(() => calculateBilling(listingCount), [listingCount]);

  const effectiveRate = listingCount > 0
    ? billing.totalMonthly / listingCount
    : 0;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseInt(e.target.value, 10);
    if (isNaN(val) || val < 0) {
      setListingCount(0);
    } else if (val > 10000) {
      setListingCount(10000);
    } else {
      setListingCount(val);
    }
  };

  const handleSliderChange = (value: number[]) => {
    setListingCount(value[0]);
  };

  return (
    <div className="space-y-6">
      {/* Calculator Input */}
      <Card className="border-gray-200 shadow-sm">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-primary" />
            <CardTitle className="text-xl">Pricing Calculator</CardTitle>
          </div>
          <CardDescription>
            Enter the number of listings to see your estimated monthly charges
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Input + Slider */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <label htmlFor="listing-count" className="text-sm font-medium text-foreground whitespace-nowrap">
                Number of Listings
              </label>
              <Input
                id="listing-count"
                type="number"
                min={0}
                max={10000}
                value={listingCount}
                onChange={handleInputChange}
                className="w-32 text-right font-semibold text-lg"
              />
            </div>
          </div>

          <Separator />

          {/* Breakdown */}
          <div className="space-y-3">
            <h4 className="font-semibold text-foreground">Cost Breakdown</h4>

            {listingCount === 0 ? (
              <div className="p-4 rounded-lg bg-muted text-center">
                <p className="text-muted-foreground">No charges apply when you have zero active listings.</p>
              </div>
            ) : (
              <div className="rounded-lg border border-border overflow-hidden">
                {/* Base fee row */}
                <div className="flex justify-between items-center px-4 py-3 bg-muted/50">
                  <div>
                    <p className="font-medium text-foreground">Base Fee</p>
                    <p className="text-sm text-muted-foreground">
                      Includes up to {BILLING_CONFIG.INCLUDED_LISTINGS} listings
                    </p>
                  </div>
                  <span className="font-semibold text-foreground">{formatCurrency(billing.baseFee)}</span>
                </div>

                {/* Tier breakdown rows */}
                {billing.tierBreakdown.map((tier, index) => (
                  <div
                    key={index}
                    className="flex justify-between items-center px-4 py-3 border-t border-border"
                  >
                    <div>
                      <p className="font-medium text-foreground">{tier.tier}</p>
                      <p className="text-sm text-muted-foreground">
                        {tier.listingsInTier.toLocaleString()} listings × {formatCurrency(tier.rate)}
                      </p>
                    </div>
                    <span className="font-semibold text-foreground">{formatCurrency(tier.amount)}</span>
                  </div>
                ))}

                {/* Total */}
                <div className="flex justify-between items-center px-4 py-4 border-t-2 border-primary/20 bg-primary/5">
                  <div>
                    <p className="font-bold text-foreground text-lg">Total Monthly Estimate</p>
                  </div>
                  <span className="text-2xl font-bold text-primary">
                    {formatCurrency(billing.totalMonthly)}
                    <span className="text-sm font-normal text-muted-foreground">/mo</span>
                  </span>
                </div>
              </div>
            )}

            {/* Effective rate */}
            {listingCount > 0 && (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-accent/50 border border-accent">
                <TrendingDown className="h-4 w-4 text-primary shrink-0" />
                <p className="text-sm text-foreground">
                  <span className="font-semibold">Effective rate:</span>{" "}
                  {formatCurrency(effectiveRate)} per listing
                  {listingCount > BILLING_CONFIG.INCLUDED_LISTINGS && (
                    <span className="text-muted-foreground">
                      {" "}— volume pricing saves you money as you scale
                    </span>
                  )}
                </p>
              </div>
            )}
          </div>

          {/* Notes */}
          <div className="flex items-start gap-2 p-3 rounded-lg bg-muted/50">
            <Info className="h-4 w-4 text-muted-foreground mt-0.5 shrink-0" />
            <div className="text-xs text-muted-foreground space-y-1">
              <p>• No charges for months with zero active listings.</p>
              <p>• Base fee is waived during your first billing month.</p>
              <p>• A one-time setup fee of {formatCurrency(BILLING_CONFIG.SETUP_FEE)} applies when your account is first verified.</p>
              <p>• Pricing tiers are progressive — you only pay the higher rate for listings in that tier.</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pricing Reference Table */}
      <PricingSlabsTable currentListings={listingCount} />
    </div>
  );
};
