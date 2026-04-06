
import { Button } from "@/components/ui/button";
import { Provider } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface SocialSignUpButtonsProps {
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const SocialSignUpButtons = ({ isLoading, setIsLoading }: SocialSignUpButtonsProps) => {
  const navigate = useNavigate();

  const checkAuthDetails = async (email: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('check-auth-details', {
        body: { email }
      });

      if (error) {
        console.error('Error checking auth details:', error);
        return null;
      }

      return data;
    } catch (error) {
      console.error('Error checking auth details:', error);
      return null;
    }
  };

  const handleOAuthSignUp = async (provider: Provider) => {
    try {
      setIsLoading(true);
      
      // Note: We can't check for email conflicts before OAuth redirect
      // This will be handled in the OAuth callback in SignUpForm
      
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/signup?oauth=true&step=2`,
          queryParams: {
            // Add additional scopes to get more user information
            access_type: 'offline',
            prompt: 'consent',
          }
        },
      });
      
      if (error) {
        toast.error(error.message);
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 mb-4">
      <Button 
        type="button" 
        variant="outline"
        className="w-full flex items-center justify-center gap-2 py-5"
        onClick={() => handleOAuthSignUp("google")}
        disabled={isLoading}
      >
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
        </svg>
        Continue with Google
      </Button>
    </div>
  );
};
