import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Building, TrendingUp, DollarSign, Loader2 } from "lucide-react";
import { calculateBilling, formatCurrency, BILLING_CONFIG } from "@/utils/billingCalculations";
import { Progress } from "@/components/ui/progress";

interface BillingOverviewProps {
  currentListings: number;
  isLoading?: boolean;
  subscriptionStatus?: string | null;
  isSubscriptionActive?: boolean;
}

export const BillingOverview = ({ 
  currentListings, 
  isLoading,
  subscriptionStatus,
  isSubscriptionActive
}: BillingOverviewProps) => {
  const billing = calculateBilling(currentListings);
  const usagePercentage = Math.min((currentListings / BILLING_CONFIG.INCLUDED_LISTINGS) * 100, 100);
  
  const getStatusBadge = () => {
    if (isSubscriptionActive) {
      return <Badge className="bg-green-100 text-green-800">Active</Badge>;
    }
    if (subscriptionStatus === 'setup_paid') {
      return <Badge className="bg-blue-100 text-blue-800">Setup Paid</Badge>;
    }
    if (subscriptionStatus === 'pending') {
      return <Badge className="bg-yellow-100 text-yellow-800">Pending Verification</Badge>;
    }
    return <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>;
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Usage Card */}
      <Card className="border-gray-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-xl">Current Billing Period</CardTitle>
              <CardDescription>Your usage and estimated charges</CardDescription>
            </div>
            {getStatusBadge()}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Listings Usage */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Building className="h-5 w-5 text-gray-600" />
                <h4 className="font-medium text-gray-900">Active Listings</h4>
              </div>
              <span className="text-2xl font-bold text-gray-900">{currentListings}</span>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Included in base fee</span>
                <span className="font-medium">{BILLING_CONFIG.INCLUDED_LISTINGS} listings</span>
              </div>
              <Progress value={usagePercentage} className="h-2" />
              {billing.overage > 0 && (
                <p className="text-sm text-amber-600">
                  {billing.overage} additional listings (overage charges apply)
                </p>
              )}
            </div>
          </div>

          {/* Estimated Monthly Charges */}
          <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
            <div className="flex items-center gap-2 mb-4">
              <DollarSign className="h-5 w-5 text-blue-600" />
              <h4 className="font-medium text-blue-900">Estimated Monthly Charges</h4>
            </div>
            
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Base subscription (up to 50 listings)</span>
                <span className="font-medium">{currentListings > 0 ? formatCurrency(BILLING_CONFIG.BASE_FEE) : '$0.00'}</span>
              </div>
              
              {billing.tierBreakdown.map((tier, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    {tier.listingsInTier} listings @ {formatCurrency(tier.rate)}/listing
                  </span>
                  <span className="font-medium">{formatCurrency(tier.amount)}</span>
                </div>
              ))}
              
              <div className="border-t border-blue-200 pt-3 flex justify-between">
                <span className="font-semibold text-blue-900">Total Estimated</span>
                <span className="text-xl font-bold text-blue-900">{formatCurrency(billing.totalMonthly)}/month</span>
              </div>
            </div>
            
            {currentListings === 0 && (
              <p className="text-sm text-blue-700 mt-3">
                No charges apply when you have zero active listings.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Current Tier Info */}
      <Card className="border-gray-200">
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-gray-600" />
            <CardTitle className="text-lg">Your Current Tier</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
            <div>
              <p className="font-semibold text-green-900">{billing.currentTier}</p>
              <p className="text-sm text-green-700">
                {currentListings <= BILLING_CONFIG.INCLUDED_LISTINGS 
                  ? 'All listings included in base fee'
                  : `${billing.overage} listings in overage tiers`}
              </p>
            </div>
            {currentListings > 0 && (
              <Badge variant="outline" className="text-green-700 border-green-300">
                {formatCurrency(billing.totalMonthly)}/mo
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
