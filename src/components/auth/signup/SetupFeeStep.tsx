import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Loader2, CreditCard, CheckCircle, ArrowLeft, Shield } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface SetupFeeStepProps {
  onBack?: () => void;
}

export const SetupFeeStep = ({ onBack }: SetupFeeStepProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const handlePaySetupFee = async () => {
    setIsLoading(true);

    try {
      // Get current user
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.user?.email) {
        toast.error("Please log in to continue");
        return;
      }

      // Get agency ID
      const { data: agencyData, error: agencyError } = await supabase
        .from("agency_users")
        .select("id")
        .eq("email", session.user.email)
        .single();

      if (agencyError || !agencyData) {
        toast.error("Could not find your agency. Please try again.");
        console.error("Agency lookup error:", agencyError);
        return;
      }

      // Store plan info for success page
      localStorage.setItem(
        "selectedPlanSummary",
        JSON.stringify({
          tier: "starter",
          label: "Setup Fee",
          monthlyAmount: 165,
          setupAmount: 320,
          listingLimit: null,
        }),
      );

      // Call create-checkout edge function
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: {
          agencyId: agencyData.id,
          tier: "starter",
          email: session.user.email,
        },
      });

      if (error) {
        console.error("Checkout error:", error);
        toast.error("Failed to start checkout: " + error.message);
        return;
      }

      if (data?.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        toast.error("No checkout URL returned");
      }
    } catch (error: any) {
      console.error("Setup fee payment error:", error);
      toast.error("An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader className="text-center">
        <div className="mx-auto mb-4 w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
          <CreditCard className="w-8 h-8 text-primary" />
        </div>
        <CardTitle className="text-2xl">One-Time Setup Fee</CardTitle>
        <CardDescription>Complete your registration by paying the setup fee</CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Setup Fee Details */}
        <div className="bg-muted/50 rounded-lg p-6 space-y-4">
          <div className="flex justify-between items-center">
            <span className="text-lg font-medium">Setup Fee</span>
            <span className="text-2xl font-bold text-primary">$320.00</span>
          </div>
          <Separator />
          <p className="text-sm text-muted-foreground">
            This one-time fee covers your account setup, verification, and access to our property listing platform.
          </p>
        </div>

        {/* Billing Info */}
        <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 space-y-3">
          <h4 className="font-semibold text-blue-900 dark:text-blue-100 flex items-center gap-2">
            <Shield className="w-4 h-4" />
            How Billing Works
          </h4>
          <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 mt-0.5 text-green-600" />
              <span>
                <strong>Today:</strong> Enter card details for the $320 setup fee (charged after account approval)
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 mt-0.5 text-green-600" />
              <span>
                <strong>Card saved:</strong> Card will be securely stored for future monthly billing
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle className="w-4 h-4 mt-0.5 text-green-600" />
              <span>
                <strong>Monthly billing:</strong> $165/month base + additional listing fees starts when your first
                listing is live
              </span>
            </li>
          </ul>
        </div>

        {/* Pricing Info */}
        <div className="bg-muted/30 rounded-lg p-4">
          <h4 className="font-semibold mb-2">Monthly Pricing</h4>
          <p className="text-sm text-muted-foreground mb-3">After your first listing is live:</p>
          <p className="text-sm text-muted-foreground mb-3">• Base: $165/month (includes first 50 listings)</p>
          <div className="mt-4">
            <h5 className="text-sm font-semibold mb-2">Listing Tier Rate per Unit (USD) per month</h5>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between items-center py-1 border-b border-muted">
                <span className="text-muted-foreground">51 to 200</span>
                <span className="font-medium">$1.50 per listing</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-muted">
                <span className="text-muted-foreground">201 to 1,000</span>
                <span className="font-medium">$0.80 per listing</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-muted">
                <span className="text-muted-foreground">1,001 to 5,000</span>
                <span className="font-medium">$0.50 per listing</span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-muted-foreground">5,001 and up</span>
                <span className="font-medium">$0.40 per listing</span>
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          {onBack && (
            <Button variant="outline" onClick={onBack} disabled={isLoading} className="sm:w-auto">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          )}
          <Button
            onClick={handlePaySetupFee}
            disabled={isLoading}
            className="flex-1 bg-rea-red hover:bg-rea-red/90"
            size="lg"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Redirecting to checkout...
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4 mr-2" />
                Pay $320 Setup Fee
              </>
            )}
          </Button>
        </div>

        {/* Security Note */}
        <p className="text-xs text-center text-muted-foreground">
          🔒 Secure payment powered by Stripe. Your card details are never stored on our servers.
        </p>
      </CardContent>
    </Card>
  );
};
