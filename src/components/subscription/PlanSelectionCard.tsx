import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Check } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const FUNCTIONS_BASE_URL = "https://sahgcaxuhpcuxnnjkdjm.supabase.co/functions/v1";

interface Plan {
  tier: "starter" | "growth" | "professional" | "enterprise" | "elite";
  label: string;
  listing_limit: number | null;
  monthly: {
    price_id: string;
    unit_amount: number | null;
    currency: string | null;
    interval: "month" | null;
  };
  setup: null | {
    price_id: string;
    unit_amount: number | null;
    currency: string | null;
  };
  warnings?: string[];
}

interface PlanSelectionCardProps {
  plan: Plan;
  isPopular?: boolean;
  onSuccess?: () => void;
}

export const PlanSelectionCard = ({ plan, isPopular, onSuccess }: PlanSelectionCardProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const isDisabled = !plan.setup || (plan.warnings && plan.warnings.length > 0);
  const monthlyAmount = plan.monthly.unit_amount ? plan.monthly.unit_amount / 100 : 0;
  const setupAmount = plan.setup?.unit_amount ? plan.setup.unit_amount / 100 : 0;

  const handleSelectPlan = async () => {
    if (isDisabled) return;

    try {
      setIsLoading(true);

      // Get current user data
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        toast.error("Please log in to continue");
        return;
      }

      // Get agency data
      const { data: agencyUser } = await supabase
        .from("agency_users")
        .select("id, name")
        .eq("email", user.email)
        .single();

      if (!agencyUser) {
        toast.error("Agency information not found");
        return;
      }

      // Store plan selection in localStorage for success page
      const planSummary = {
        tier: plan.tier,
        label: plan.label,
        monthlyAmount,
        setupAmount,
        listingLimit: plan.listing_limit,
      };
      localStorage.setItem("selectedTier", plan.tier);
      localStorage.setItem("selectedPlanSummary", JSON.stringify(planSummary));

      // Create checkout session
      const response = await fetch(`${FUNCTIONS_BASE_URL}/create-checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`,
        },
        body: JSON.stringify({
          agencyId: agencyUser.id,
          tier: plan.tier.replace(/_monthly$/, ""),
          email: user.email,
          name: agencyUser.name,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create checkout session");
      }

      const data = await response.json();

      if (data?.url) {
        // Open checkout in new tab to avoid iframe restrictions
        window.open(data.url, "_blank");
      } else {
        throw new Error("No checkout URL received");
      }
    } catch (error: any) {
      console.error("Error creating checkout session:", error);
      toast.error("Failed to start checkout: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const selectButton = (
    <Button
      onClick={handleSelectPlan}
      disabled={isLoading || isDisabled}
      className="w-full"
      variant={isPopular ? "default" : "outline"}
    >
      {isLoading ? "Processing..." : isDisabled ? "Temporarily Unavailable" : "Select Plan"}
    </Button>
  );

  return (
    <Card className={`relative ${isPopular ? "ring-2 ring-primary border-primary" : ""}`}>
      {isPopular && (
        <Badge className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-primary text-primary-foreground">
          Most Popular
        </Badge>
      )}

      <CardHeader className="text-center">
        <CardTitle className="text-xl">{plan.label}</CardTitle>
        <div className="mt-4 space-y-2">
          <div>
            <span className="text-3xl font-bold">${monthlyAmount}</span>
            <span className="text-muted-foreground">/month</span>
          </div>
          {setupAmount > 0 && <div className="text-sm text-muted-foreground">Setup fee: ${setupAmount} one-time</div>}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center gap-2">
          <Check className="h-5 w-5 text-green-600" />
          <span>
            {plan.listing_limit ? `Up to ${plan.listing_limit.toLocaleString()} listings` : "Unlimited listings"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="h-5 w-5 text-green-600" />
          <span>International portal distribution</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="h-5 w-5 text-green-600" />
          <span>SFTP and bulk upload support</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="h-5 w-5 text-green-600" />
          <span>Real-time sync</span>
        </div>
        <div className="flex items-center gap-2">
          <Check className="h-5 w-5 text-green-600" />
          <span>24/7 support</span>
        </div>
      </CardContent>

      <CardFooter>
        {isDisabled && plan.warnings ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>{selectButton}</TooltipTrigger>
              <TooltipContent>
                <p>{plan.warnings.join(", ")}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          selectButton
        )}
      </CardFooter>
    </Card>
  );
};
