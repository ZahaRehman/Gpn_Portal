import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useSubscriberData = (email?: string) => {
  return useQuery({
    queryKey: ['subscriber', email],
    queryFn: async () => {
      if (!email) return null;
      
      // First get the agency_id from agency_users
      const { data: agencyData, error: agencyError } = await supabase
        .from('agency_users')
        .select('id')
        .eq('email', email)
        .maybeSingle();
      
      if (agencyError || !agencyData) {
        console.error('Error fetching agency data:', agencyError);
        return null;
      }
      
      // Then get subscription data
      const { data, error } = await supabase
        .from('subscriptions')
        .select('*')
        .eq('agency_id', agencyData.id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching subscription data:', error);
        throw error;
      }
      
      return data;
    },
    enabled: !!email,
    staleTime: 30000,
  });
};

export const useSubscriberStatus = (email?: string) => {
  return useQuery({
    queryKey: ['subscriberStatus', email],
    queryFn: async () => {
      if (!email) return { hasPaymentMethod: false, hasSubscription: false };
      
      // First get the agency_id from agency_users
      const { data: agencyData, error: agencyError } = await supabase
        .from('agency_users')
        .select('id')
        .eq('email', email)
        .maybeSingle();
      
      if (agencyError || !agencyData) {
        return { hasPaymentMethod: false, hasSubscription: false };
      }
      
      const { data, error } = await supabase
        .from('subscriptions')
        .select('stripe_customer_id, default_payment_method_id, status')
        .eq('agency_id', agencyData.id)
        .maybeSingle();
      
      if (error) {
        console.error('Error fetching subscriber status:', error);
        return { hasPaymentMethod: false, hasSubscription: false };
      }
      
      return {
        hasPaymentMethod: !!(data?.stripe_customer_id && data?.default_payment_method_id),
        hasSubscription: !!data?.stripe_customer_id,
        status: data?.status || 'inactive'
      };
    },
    enabled: !!email,
    staleTime: 30000,
  });
};
