import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { BILLING_CONFIG, formatCurrency } from "@/utils/billingCalculations";
import { Check } from "lucide-react";

interface PricingSlabsTableProps {
  currentListings: number;
}

export const PricingSlabsTable = ({ currentListings }: PricingSlabsTableProps) => {
  const getCurrentTierIndex = () => {
    if (currentListings === 0) return -1;
    if (currentListings <= 50) return 0;
    if (currentListings <= 200) return 1;
    if (currentListings <= 1000) return 2;
    if (currentListings <= 5000) return 3;
    return 4;
  };
  
  const currentTierIndex = getCurrentTierIndex();
  
  const slabs = [
    { range: '1 - 50', rate: 'Included', description: 'Included in base fee', included: true },
    { range: '51 - 200', rate: '$1.50', description: 'Per listing per month' },
    { range: '201 - 1,000', rate: '$0.80', description: 'Per listing per month' },
    { range: '1,001 - 5,000', rate: '$0.50', description: 'Per listing per month' },
    { range: '5,001+', rate: '$0.40', description: 'Per listing per month' },
  ];

  return (
    <Card className="border-gray-200">
      <CardHeader>
        <CardTitle className="text-lg">Pricing Structure</CardTitle>
        <CardDescription>
          Progressive pricing based on your monthly listing volume
        </CardDescription>
      </CardHeader>
      <CardContent>
        {/* Setup Fee Info */}
        <div className="mb-4 p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-green-900">One-Time Setup Fee</h4>
              <p className="text-sm text-green-700">Charged once when your account is verified</p>
            </div>
            <span className="text-2xl font-bold text-green-900">{formatCurrency(BILLING_CONFIG.SETUP_FEE)}</span>
          </div>
        </div>

        {/* Base Fee Info */}
        <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold text-blue-900">Base Monthly Subscription</h4>
              <p className="text-sm text-blue-700">Includes up to 50 listings per month</p>
            </div>
            <span className="text-2xl font-bold text-blue-900">{formatCurrency(BILLING_CONFIG.BASE_FEE)}</span>
          </div>
          <p className="text-xs text-blue-600 mt-2">
            * No charge for months with zero active listings
          </p>
        </div>

        {/* Pricing Tiers Table */}
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Listing Range</TableHead>
                <TableHead>Monthly Rate</TableHead>
                <TableHead>Description</TableHead>
                <TableHead className="text-center">Your Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {slabs.map((slab, index) => {
                const isCurrentTier = index === currentTierIndex;
                const isWithinRange = index <= currentTierIndex;
                
                return (
                  <TableRow 
                    key={slab.range}
                    className={isCurrentTier ? 'bg-green-50' : ''}
                  >
                    <TableCell className="font-medium">{slab.range}</TableCell>
                    <TableCell>
                      {slab.included ? (
                        <Badge variant="secondary">Included</Badge>
                      ) : (
                        <span className="font-semibold text-gray-900">{slab.rate}</span>
                      )}
                    </TableCell>
                    <TableCell className="text-gray-600 text-sm">{slab.description}</TableCell>
                    <TableCell className="text-center">
                      {isCurrentTier ? (
                        <Badge className="bg-green-100 text-green-800">
                          <Check className="h-3 w-3 mr-1" />
                          Current
                        </Badge>
                      ) : isWithinRange ? (
                        <Check className="h-4 w-4 text-green-600 mx-auto" />
                      ) : null}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>

      </CardContent>
    </Card>
  );
};
