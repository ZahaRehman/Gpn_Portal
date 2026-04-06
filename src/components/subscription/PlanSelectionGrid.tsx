import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { PlanSelectionCard } from "./PlanSelectionCard";
import { Skeleton } from "@/components/ui/skeleton";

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

interface PlanSelectionGridProps {
  onSuccess?: () => void;
}

export const PlanSelectionGrid = ({ onSuccess }: PlanSelectionGridProps) => {
  const { data: plans, isLoading, error } = useQuery({
    queryKey: ['stripe-plans'],
    queryFn: async (): Promise<Plan[]> => {
      const { data: { session } } = await supabase.auth.getSession();
      const response = await fetch(`${FUNCTIONS_BASE_URL}/get-plans`, {
        headers: {
          'Authorization': `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json',
        },
      });
      if (!response.ok) {
        throw new Error('Failed to fetch plans');
      }
      const data = await response.json();
      return data as Plan[];
    },
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-96" />
        ))}
      </div>
    );
  }

  if (error || !plans?.length) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground">No plans available at the moment.</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-2 text-primary hover:underline"
        >
          Try again
        </button>
      </div>
    );
  }

  // Sort plans by listing_limit ascending
  const sortedPlans = [...plans].sort((a, b) => {
    if (a.listing_limit === null) return 1;
    if (b.listing_limit === null) return -1;
    return a.listing_limit - b.listing_limit;
  });

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {sortedPlans.map((plan) => (
        <PlanSelectionCard
          key={plan.tier}
          plan={plan}
          isPopular={plan.tier === 'professional'}
          onSuccess={onSuccess}
        />
      ))}
    </div>
  );
};