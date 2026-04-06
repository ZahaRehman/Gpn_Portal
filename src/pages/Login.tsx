
import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { MainContent } from "@/components/layout/MainContent";
import { LoginForm } from "@/components/auth/LoginForm";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const LoginPage = () => {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const checkAuthAndRedirect = async () => {
      const { data } = await supabase.auth.getSession();
      
      if (data.session) {
        setIsLoggedIn(true);
        
        const userEmail = data.session.user.email;
        
        try {
          // Check if user has accepted terms and conditions
          const { data: userData, error } = await supabase
            .from('agency_users')
            .select('*')
            .eq('email', userEmail)
            .single();
            
          if (error) {
            console.error("Error fetching user data:", error);
            // If user doesn't exist in agency_users table, redirect to step 2
            navigate("/signup?step=2");
            return;
          }
          
          // If user is verified, redirect directly to upload page
          if (userData.status === 'verified') {
            navigate("/upload");
            return;
          }
          
          // Check if terms and conditions are not accepted
          if (!userData.is_terms_and_conditions_selected) {
            toast.info("Please accept the terms and conditions to complete your registration.");
            navigate("/signup?step=5");
            return;
          }
          
          // If terms are accepted, check other completion steps
          // Priority 1: Check basic profile details
          if (!userData.phone_number || !userData.contact_name || !userData.country || !userData.full_address) {
            toast.info("Please complete your agency profile.");
            navigate("/signup?step=2");
            return;
          }
          
          // Priority 2: Check document uploads
          const documentUrls = userData.document_urls as any;
          if (!documentUrls || 
              !documentUrls.id|| documentUrls.id.length === 0 ||
              !documentUrls.license || documentUrls.license.length === 0) {
            toast.info("Please upload your required documents.");
            navigate("/signup?step=3");
            return;
          }
          
          // Priority 3: Check payment method - query subscriptions table via agency_id
          const { data: agencyIdData } = await supabase
            .from('agency_users')
            .select('id')
            .eq('email', userData.email)
            .maybeSingle();
            
          if (agencyIdData) {
            const { data: subscriptionData } = await supabase
              .from('subscriptions')
              .select('stripe_customer_id, default_payment_method_id')
              .eq('agency_id', agencyIdData.id)
              .maybeSingle();
              
            if (!subscriptionData?.stripe_customer_id || !subscriptionData?.default_payment_method_id) {
              toast.info("Please add a payment method.");
              navigate("/signup?step=4");
              return;
            }
          } else {
            toast.info("Please add a payment method.");
            navigate("/signup?step=4");
            return;
          }
          
          // If everything is complete, redirect to upload
          navigate("/upload");
        } catch (error) {
          console.error("Error checking user profile:", error);
        }
      } else {
        setIsLoggedIn(false);
      }
    };
    
    checkAuthAndRedirect();
    
    // Subscribe to auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setIsLoggedIn(false);
      } else if (session) {
        setIsLoggedIn(true);
        // Recheck user status when they sign in
        setTimeout(() => {
          checkAuthAndRedirect();
        }, 100);
      }
    });
    
    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  return (
    <div className="min-h-screen bg-rea-snowgun-50">
      <Header toggleSidebar={() => {}} isLoggedIn={isLoggedIn} />
      <MainContent sidebarOpen={false}>
        <div className="max-w-md mx-auto">
          <div className="mb-6 flex justify-between items-center">
            <Link to="/">
              <Button variant="ghost" className="gap-2 text-rea-snowgun-600">
                <ArrowLeft className="h-4 w-4" />
                Back to Home
              </Button>
            </Link>
          </div>
          <LoginForm />
        </div>
      </MainContent>
    </div>
  );
};

export default LoginPage;
