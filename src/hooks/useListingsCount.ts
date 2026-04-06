
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useListingsCount = () => {
  return useQuery({
    queryKey: ['listings-count'],
    queryFn: async () => {
      try {
        const { data, error } = await supabase.functions.invoke('get-listings-count');
        
        if (error) {
          console.error("Error invoking get-listings-count function:", error);
          // Return null to indicate data is unavailable (don't show error toast for external API issues)
          return null;
        }
        
        if (data.status === "success" && typeof data.data === "number") {
          return data.data;
        } else {
          console.error("Unexpected API response format:", data);
          return null;
        }
      } catch (error) {
        console.error("Error fetching listings count:", error);
        // Silently fail - external API may be unavailable
        return null;
      }
    },
    retry: false, // Don't retry on timeout errors
    staleTime: 60000 // Cache for 1 minute
  });
};
