
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface SubscribeButtonProps {
  priceId: string;
  isLoading?: boolean;
}

export const SubscribeButton = ({ priceId, isLoading: externalLoading }: SubscribeButtonProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleSubscribe = async () => {
    try {
      setIsLoading(true);
      const { data, error } = await supabase.functions.invoke('create-checkout', {
        body: { price_id: priceId }
      });
      
      if (error) throw error;
      
      if (data?.url) {
        window.location.href = data.url;
      }
    } catch (error: any) {
      toast.error("Failed to start subscription process: " + error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Button 
      onClick={handleSubscribe} 
      disabled={isLoading || externalLoading}
      className="bg-rea-red hover:bg-rea-red/90"
    >
      {(isLoading || externalLoading) ? "Loading..." : "Subscribe Now"}
    </Button>
  );
};
