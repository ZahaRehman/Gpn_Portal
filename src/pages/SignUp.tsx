import { useState, useEffect } from "react";
import { Header } from "@/components/layout/Header";
import { MainContent } from "@/components/layout/MainContent";
import { SignUpForm } from "@/components/auth/SignUpForm";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/components/ui/use-toast";

interface DocumentUrls {
  license?: string;
  id?: string;
  [key: string]: string | undefined;
}

const SignUpPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const stepParam = searchParams.get("step");
  const oauthParam = searchParams.get("oauth");
  const resetFlow = searchParams.get("reset") === "true";
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [savedEmail, setSavedEmail] = useState<string | null>(null);

  
  useEffect(() => {
    const checkAuth = async () => {
      if (resetFlow) {
        localStorage.removeItem("onboardingStep");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("tempPassword");
        navigate('/signup', { replace: true });
        return;
      }

      if (stepParam) localStorage.setItem("onboardingStep", stepParam);

      const { data } = await supabase.auth.getSession();

      const hasOngoingSession = sessionStorage.getItem("hasOngoingSignup");
      if (hasOngoingSession) {
        const savedUserEmail = localStorage.getItem("userEmail");
        setSavedEmail(savedUserEmail);
      } else {
        if (!oauthParam) {
          localStorage.removeItem("onboardingStep");
          localStorage.removeItem("userEmail");
          localStorage.removeItem("tempPassword");
        }
        sessionStorage.setItem("hasOngoingSignup", "true");
      }

      if (data.session) {
        setIsLoggedIn(true);
        const userEmail = data.session.user.email;

        if (oauthParam === "true" && stepParam) {
          localStorage.setItem("onboardingStep", stepParam);
          localStorage.setItem("userEmail", userEmail || "");
          setIsLoading(false);
          return;
        }

        try {
          // ★ include agency_id in the query (we need it to check subscriptions)
          const { data: userData, error } = await supabase
            .from('agency_users')
            .select('id, phone_number, document_urls, contact_name, country, full_address, is_terms_and_conditions_selected, status')
            .eq('email', userEmail)
            .single();

          if (error) {
            console.error("Error fetching user data:", error);
            localStorage.setItem("onboardingStep", "2");
            localStorage.setItem("userEmail", userEmail || "");
            toast({ title: "Profile Incomplete", description: "Please complete your profile setup" });
            setIsLoading(false);
            return;
          }

          if (userData.status === 'verified') {
            navigate("/upload");
            return;
          }

          // Priority 1: profile details
          if (!userData.phone_number || !userData.contact_name || !userData.country || !userData.full_address) {
            localStorage.setItem("onboardingStep", "2");
            localStorage.setItem("userEmail", userEmail || "");
            toast({ title: "Profile Incomplete", description: "Please complete your agency profile" });
            setIsLoading(false);
            return;
          }

          // Priority 2: documents
          const documentUrls = userData.document_urls as any;
          if (
            !documentUrls ||
            !documentUrls.id || !documentUrls.id.url ||
            !documentUrls.license || !documentUrls.license.url
          ) {
            localStorage.setItem("onboardingStep", "3");
            localStorage.setItem("userEmail", userEmail || "");
            toast({ title: "Documents Required", description: "Please upload your required documents" });
            setIsLoading(false);
            return;
          }

          // ★ Priority 3: setup fee & plan selection (subscriptions table)
          // We consider setup complete if selected_tier exists AND setup_paid_at is set AND amount > 0.
          let needsSetupPayment = true;
          if (userData.id) {
            const { data: subRow, error: subErr } = await supabase
              .from('subscriptions')
              .select('selected_tier, setup_paid_at, setup_fee_amount_cents, stripe_customer_id, default_payment_method_id')
              .eq('agency_id', userData.id)
              .maybeSingle();

            if (subErr) {
              console.warn("subscriptions lookup failed:", subErr);
            } else if (subRow) {
              // Consider setup complete if setup_paid_at exists OR stripe_customer_id exists
              needsSetupPayment = !subRow.setup_paid_at && !subRow.stripe_customer_id;
            } else {
              // No subscription record yet means payment method not added
              needsSetupPayment = true;
            }
          }

          if (needsSetupPayment) {
            localStorage.setItem("onboardingStep", "4");
            localStorage.setItem("userEmail", userEmail || "");
            setIsLoading(false);
            return;
          }

          // Priority 4: terms & conditions
          if (!userData.is_terms_and_conditions_selected) {
            localStorage.setItem("onboardingStep", "5");
            localStorage.setItem("userEmail", userEmail || "");
            toast({ title: "Terms Agreement Required", description: "Please accept the terms and conditions" });
            setIsLoading(false);
            return;
          }

          // All steps complete → upload page
          navigate("/upload");
          return;
        } catch (error) {
          console.error("Error checking user profile:", error);
        }
      } else {
        setIsLoggedIn(false);
        if (!localStorage.getItem("onboardingStep")) {
          localStorage.removeItem("userEmail");
        }
      }

      setIsLoading(false);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') setIsLoggedIn(false);
      else if (session) setIsLoggedIn(true);
    });

    window.addEventListener('beforeunload', () => {
      sessionStorage.removeItem("hasOngoingSignup");
    });

    return () => {
      subscription.unsubscribe();
      window.removeEventListener('beforeunload', () => {
        sessionStorage.removeItem("hasOngoingSignup");
      });
    };
  }, [stepParam, navigate, oauthParam, resetFlow]);

  return (
    <div className="min-h-screen bg-rea-snowgun-50">
      <Header toggleSidebar={() => {}} isLoggedIn={isLoggedIn} />
      <MainContent sidebarOpen={false}>
        <div className="max-w-5xl mx-auto">
          <div className="mb-6 flex justify-between items-center">
            <Button
              onClick={() => {
                localStorage.removeItem("onboardingStep");
                localStorage.removeItem("userEmail");
                localStorage.removeItem("tempPassword");
                sessionStorage.removeItem("hasOngoingSignup");
                sessionStorage.clear();
                localStorage.clear();
                navigate("/");
              }}
              variant="ghost"
              className="gap-2 text-rea-snowgun-600"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Button>
          </div>
          <SignUpForm />
        </div>
      </MainContent>
    </div>
  );
};

export default SignUpPage;
