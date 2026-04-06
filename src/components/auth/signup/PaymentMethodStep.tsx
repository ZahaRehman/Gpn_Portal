import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Shield, Clock, CheckCircle2, Info } from "lucide-react";
import { BILLING_CONFIG, formatCurrency } from "@/utils/billingCalculations";
import PaymentMethodWrapper from "@/components/auth/PaymentMethodForm";
import { supabase } from "@/integrations/supabase/client";
import { useState, useEffect } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface PaymentMethodStepProps {
  onSuccess?: () => void;
  onBack?: () => void;
}

export const PaymentMethodStep = ({ onSuccess, onBack }: PaymentMethodStepProps) => {
  const [email, setEmail] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    const getEmail = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (user?.email) {
        setEmail(user.email);
      }
      setIsLoading(false);
    };
    getEmail();
  }, []);
  
  if (isLoading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardContent className="py-12">
          <Skeleton className="h-96 w-full" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl">Add Payment Method</CardTitle>
        <CardDescription>
          Add your payment details to complete your account setup
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Billing Info */}
        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
          <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
            <Info className="h-5 w-5" />
            How Billing Works
          </h3>
          <div className="space-y-3 text-sm text-blue-800">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">One-Time Setup Fee: {formatCurrency(BILLING_CONFIG.SETUP_FEE)}</p>
                <p className="text-blue-700">Charged once when your account is verified.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Base Monthly: {formatCurrency(BILLING_CONFIG.BASE_FEE)}/month</p>
                <p className="text-blue-700">Includes up to {BILLING_CONFIG.INCLUDED_LISTINGS} listings. Only charged when you have active listings.</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">Additional Listings</p>
                <p className="text-blue-700">Progressive monthly rates from $1.50 to $0.40 per listing for usage above 50</p>
              </div>
            </div>
          </div>
        </div>

        {/* When You'll Be Charged */}
        <Alert className="border-amber-200 bg-amber-50">
          <Clock className="h-5 w-5 text-amber-600" />
          <AlertDescription className="text-amber-800">
            <strong>When will I be charged?</strong>
            <ul className="mt-2 space-y-1 text-sm">
              <li>• <strong>Setup fee</strong> — charged once when your account is verified</li>
              <li>• <strong>Monthly subscription</strong> — starts when your first listings are published</li>
              <li>• No charges if you have zero listings in a given month</li>
            </ul>
          </AlertDescription>
        </Alert>

        {/* Pricing Tiers Preview */}
        <div className="bg-gray-50 rounded-lg p-4 border">
          <h4 className="font-medium text-gray-900 mb-2">Additional Monthly Listing Rates</h4>
          <p className="text-xs text-gray-500 mb-3">First 50 listings are included in your base monthly fee</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div className="flex justify-between p-2 bg-white rounded">
              <span className="text-gray-600">51-200 listings</span>
              <Badge variant="secondary">$1.50/listing</Badge>
            </div>
            <div className="flex justify-between p-2 bg-white rounded">
              <span className="text-gray-600">201-1,000 listings</span>
              <Badge variant="secondary">$0.80/listing</Badge>
            </div>
            <div className="flex justify-between p-2 bg-white rounded">
              <span className="text-gray-600">1,001-5,000 listings</span>
              <Badge variant="secondary">$0.50/listing</Badge>
            </div>
            <div className="flex justify-between p-2 bg-white rounded">
              <span className="text-gray-600">5,001+ listings</span>
              <Badge variant="secondary">$0.40/listing</Badge>
            </div>
          </div>
        </div>

        {/* Security Note */}
        <div className="flex items-center gap-2 text-sm text-gray-600 justify-center">
          <Shield className="h-4 w-4" />
          <span>Your payment details are securely processed by Stripe</span>
        </div>

        {/* Payment Form */}
        {email && (
          <PaymentMethodWrapper 
            email={email} 
            onSuccess={onSuccess || (() => {})} 
            onBack={onBack || (() => {})}
          />
        )}
      </CardContent>
    </Card>
  );
};
