import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { BILLING_CONFIG, formatCurrency } from "@/utils/billingCalculations";
import { Badge } from "@/components/ui/badge";

interface PricingTableDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PricingTableDialog({ open, onOpenChange }: PricingTableDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-gray-900">Pricing Structure</DialogTitle>
          <DialogDescription className="text-gray-600">
            Simple, transparent pricing for all agencies
          </DialogDescription>
        </DialogHeader>
        <div className="overflow-y-auto max-h-[70vh] space-y-6">
          {/* Base Pricing */}
          <div className="bg-gray-50 rounded-lg p-4 border">
            <h4 className="font-semibold text-gray-900 mb-3">Base Pricing</h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-white rounded border">
                <div>
                  <p className="font-medium">Monthly Base Fee</p>
                  <p className="text-sm text-gray-500">Includes up to {BILLING_CONFIG.INCLUDED_LISTINGS} listings</p>
                </div>
                <Badge variant="secondary" className="text-lg px-3 py-1">{formatCurrency(BILLING_CONFIG.BASE_FEE)}/mo</Badge>
              </div>
            </div>
          </div>

          {/* Progressive Rates */}
          <div>
            <h4 className="font-semibold text-gray-900 mb-3">Additional Listing Rates</h4>
            <p className="text-sm text-gray-600 mb-3">For listings above 50, progressive monthly rates apply (from $1.50 down to $0.40 per listing):</p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="font-semibold">Listing Range</TableHead>
                  <TableHead className="font-semibold text-right">Rate per Listing per Month</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {BILLING_CONFIG.TIERS.map((tier, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">
                      {tier.max === Infinity 
                        ? `${tier.min.toLocaleString()}+ listings` 
                        : `${tier.min.toLocaleString()} - ${tier.max.toLocaleString()} listings`}
                    </TableCell>
                    <TableCell className="text-right">
                      <Badge variant="outline">{formatCurrency(tier.rate)}/listing/mo</Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          
          {/* Important Notes */}
          <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h4 className="font-semibold text-blue-900 mb-2">Important Notes</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• Monthly charges begin when you publish your first listing</li>
              <li>• No charges for months with zero active listings</li>
            </ul>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
