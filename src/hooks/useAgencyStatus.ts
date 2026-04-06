
import { useQuery } from "@tanstack/react-query";
import { toast } from "@/components/ui/use-toast";
import { supabase } from "@/integrations/supabase/client";

export const useAgencyStatus = () => {
  return useQuery({
    queryKey: ['agencyStatus'],
    queryFn: async () => {
      try {
        // First check if the user is authenticated
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          throw new Error('User not authenticated');
        }
        
        // Query with the user's ID as the primary identifier
        // This matches our RLS policy
        const { data: agencyProfile, error } = await supabase
          .from('agency_users')
          .select('*')
          .eq('email', user.email)
          .maybeSingle();
        
        if (error) {
          console.error("Error fetching agency by ID:", error);
          throw new Error('Could not find agency profile');
        }
        
        if (!agencyProfile) {
          throw new Error('Agency profile not found');
        }
        
        // Return more detailed information about the profile
        return { 
          status: agencyProfile.status,
          id: agencyProfile.id,
          isVerified: agencyProfile.status === 'verified',
          email: agencyProfile.email,
          name: agencyProfile.name,
          estimated_property_volume: agencyProfile.estimated_property_volume,
          current_listing_count: 0 // Default value since it might not exist in the database
        };
      } catch (error) {
        console.error("Error fetching agency status:", error);
        toast({
          title: "Failed to get agency status",
          description: "Could not retrieve your agency verification status",
          variant: "destructive"
        });
        throw error;
      }
    },
    retry: 1,
    staleTime: 60000 // Cache for 1 minute
  });
};
