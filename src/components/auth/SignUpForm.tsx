import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { MailCheck, ChevronRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { AgencyDetailsForm } from "@/components/auth/AgencyDetailsForm";
import PaymentMethodWrapper from "./PaymentMethodForm";
import { EmailSignUpForm } from "./signup/EmailSignUpForm";
import { SocialSignUpButtons } from "./signup/SocialSignUpButtons";
import { DocumentUpload } from "./signup/DocumentUpload";
import { SetupFeeStep } from "./signup/SetupFeeStep";
import { TermsAgreement } from "./signup/TermsAgreement";
import { supabase } from "@/integrations/supabase/client";

// Define a type for document URLs
interface DocumentUrls {
  license?: string;
  id?: string;
  [key: string]: string | undefined;
}

// Define a type for user data that includes status
interface AgencyUserData {
  phone_number: string | null;
  document_urls: DocumentUrls | null;
  contact_name: string | null;
  country: string | null;
  full_address: string | null;
  status?: string;
  is_terms_and_conditions_selected: boolean;
}

const steps = [
  { id: 1, title: "Account Creation" },
  { id: 2, title: "Agency Profile" },
  { id: 3, title: "Document Upload" },
  { id: 4, title: "Select Plan" },
  { id: 5, title: "Terms Agreement" },
];

export const SignUpForm = () => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [emailSent, setEmailSent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  type SubRow = {
    selected_tier: string | null;
    setup_paid_at: string | null;
    setup_fee_amount_cents: number | null;
    stripe_customer_id: string | null;
    default_payment_method_id: string | null;
  };

  async function needsSetupStep(agencyId: string): Promise<boolean> {
    const { data: subRow, error } = await supabase
      .from("subscriptions")
      .select("selected_tier, setup_paid_at, setup_fee_amount_cents, stripe_customer_id, default_payment_method_id")
      .eq("agency_id", agencyId)
      .maybeSingle()
      .returns<SubRow | null>();

    if (error) {
      console.warn("subscriptions lookup failed:", error);
      // Fail-safe: keep user on step 4 until we can confirm
      return true;
    }

    if (!subRow) return true;

    // Consider setup complete if setup_paid_at exists OR stripe_customer_id exists
    const setupComplete = !!subRow.setup_paid_at || !!subRow.stripe_customer_id;
    return !setupComplete;
  }

  const checkAuthDetails = async (email: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("check-auth-details", {
        body: { email },
      });

      if (error) {
        console.error("Error checking auth details:", error);
        return null;
      }

      return data;
    } catch (error) {
      console.error("Error checking auth details:", error);
      return null;
    }
  };

  useEffect(() => {
    const initializeSignup = async () => {
      // Check if this is a fresh browser session
      const hasOngoingSession = sessionStorage.getItem("hasOngoingSignup");

      // Check for URL parameters first
      const stepParam = searchParams.get("step");
      const oauthParam = searchParams.get("oauth");

      if (stepParam) {
        setStep(parseInt(stepParam));
      }

      // Only load stored state if this is not a fresh browser session
      if (hasOngoingSession) {
        // Check for stored onboarding state
        const savedStep = localStorage.getItem("onboardingStep");
        const savedEmail = localStorage.getItem("userEmail");

        if (savedStep && savedEmail) {
          setStep(parseInt(savedStep));
          setEmail(savedEmail);
          toast.info("Welcome back! Please continue your profile setup.");
        }
      } else {
        // Mark that we're now in an ongoing session
        sessionStorage.setItem("hasOngoingSignup", "true");

        // Clear any existing data for fresh start
        localStorage.removeItem("onboardingStep");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("tempPassword");
      }

      // Check for authenticated user and get their email
      const { data } = await supabase.auth.getSession();
      if (data.session?.user.email) {
        const userEmail = data.session.user.email;
        setEmail(userEmail);

        // If coming from OAuth flow, check for conflicts and handle user setup
        if (oauthParam === "true") {
          setIsLoading(true);

          // Check for email/password login conflict
          const authDetails = await checkAuthDetails(userEmail);

          if (authDetails && authDetails.exists) {
            const { primaryProvider } = authDetails;

            // Get the current OAuth provider from session metadata
            const currentProvider = data.session.user.app_metadata?.provider;

            // Check if this OAuth provider conflicts with existing email login
            if (primaryProvider === "email" && (currentProvider === "google" || currentProvider === "azure")) {
              const providerName = currentProvider === "google" ? "Google" : "Microsoft";

              toast.error(
                `This ${providerName} account is already registered with a normal login method. Please use your email and password to log in.`,
              );

              // Sign out the OAuth session and redirect to login
              await supabase.auth.signOut();
              navigate("/login");
              setIsLoading(false);
              return;
            }
          }

          try {
            // Get the user's display name from user metadata (from OAuth)
            const userName = data.session.user.user_metadata?.full_name || data.session.user.user_metadata?.name || "";

            // Check if user exists in agency_users table
            let { data: agencyData, error } = await supabase.from("agency_users").select("*").eq("email", userEmail);

            if (error) throw error;

            // If user has completed onboarding, redirect to dashboard
            if (agencyData && agencyData.length > 0) {
              const userData = agencyData[0] as AgencyUserData & { is_terms_and_conditions_selected: boolean };

              // Update the contact_name with OAuth user name if it's not set or uses email-based name
              if (!userData.contact_name || userData.contact_name === userEmail.split("@")[0]) {
                const { error: updateError } = await supabase
                  .from("agency_users")
                  .update({ contact_name: userName })
                  .eq("email", userEmail);

                if (updateError) {
                  console.error("Error updating contact name:", updateError);
                }
              }

              // Check which step they need to continue from based on priority

              // Priority 1: Check if basic profile details are missing
              if (!userData.phone_number || !userData.contact_name || !userData.country || !userData.full_address) {
                setStep(2);
                localStorage.setItem("onboardingStep", "2");
                localStorage.setItem("userEmail", userEmail);
              }
              // Priority 2: Check if documents are missing
              else if (
                !userData.document_urls ||
                !userData.document_urls?.id ||
                userData.document_urls.id.length === 0 ||
                !userData.document_urls?.license ||
                userData.document_urls.license.length === 0
              ) {
                setStep(3);
                localStorage.setItem("onboardingStep", "3");
                localStorage.setItem("userEmail", userEmail);
              }
              // Priority 3: Check if payment method is missing - check subscribers table
              else {
                // get agency id for this user
                const { data: userRow } = await supabase
                  .from("agency_users")
                  .select("id")
                  .eq("email", userEmail)
                  .single();

                const mustDoSetup = userRow?.id ? await needsSetupStep(userRow.id) : true;

                if (mustDoSetup) {
                  setStep(4);
                  localStorage.setItem("onboardingStep", "4");
                  localStorage.setItem("userEmail", userEmail);
                }
                // Priority 4: Terms
                else if (!userData.is_terms_and_conditions_selected) {
                  setStep(5);
                  localStorage.setItem("onboardingStep", "5");
                  localStorage.setItem("userEmail", userEmail);
                } else {
                  navigate("/upload");
                  return;
                }
              }
            } else {
              // User doesn't exist in agency_users table yet, create entry and continue to step 2
              const { error: insertError } = await supabase.from("agency_users").insert({
                email: userEmail,
                name: "",
                status: "pending",
                documents_submitted: false,
                registered_date: new Date().toISOString(),
                document_urls: null,
                contact_email: "",
                contact_name: userName, // Use OAuth user's name
                website: "",
                full_address: "",
                is_terms_and_conditions_selected: false,
              });

              if (insertError) {
                console.error("Error creating user record:", insertError);
              }

              setStep(2);
              localStorage.setItem("onboardingStep", "2");
              localStorage.setItem("userEmail", userEmail);
            }
          } catch (error) {
            console.error("Error checking OAuth user:", error);
          } finally {
            setIsLoading(false);
          }
        } else {
          // Standard session check for non-OAuth flow
          try {
            const { data: userData, error } = await supabase
              .from("agency_users")
              .select("*")
              .eq("email", userEmail)
              .single();

            // Based on priority checks, direct to the appropriate step
            if (error) {
              setStep(2); // No user record, go to agency details
              localStorage.setItem("onboardingStep", "2");
              localStorage.setItem("userEmail", userEmail);
            } else {
              const typedUserData = userData as AgencyUserData & { is_terms_and_conditions_selected: boolean };

              // Priority 1: Check if basic profile details are missing
              if (
                !typedUserData.phone_number ||
                !typedUserData.contact_name ||
                !typedUserData.country ||
                !typedUserData.full_address
              ) {
                setStep(2);
                localStorage.setItem("onboardingStep", "2");
                localStorage.setItem("userEmail", userEmail);
              }
              // Priority 2: Check if documents are missing
              else if (
                !typedUserData.document_urls ||
                !typedUserData.document_urls?.id ||
                typedUserData.document_urls.id.length === 0 ||
                !typedUserData.document_urls?.license ||
                typedUserData.document_urls.license.length === 0
              ) {
                setStep(3);
                localStorage.setItem("onboardingStep", "3");
                localStorage.setItem("userEmail", userEmail);
              }
              // Priority 3: Check if payment method is missing - check subscribers table
              // Priority 3: Setup fee + plan selection via `subscriptions` (using agency id)
              else {
                const { data: userRow } = await supabase
                  .from("agency_users")
                  .select("id")
                  .eq("email", userEmail)
                  .single();

                const mustDoSetup = userRow?.id ? await needsSetupStep(userRow.id) : true;

                if (mustDoSetup) {
                  setStep(4);
                  localStorage.setItem("onboardingStep", "4");
                  localStorage.setItem("userEmail", userEmail);
                } else if (!typedUserData.is_terms_and_conditions_selected) {
                  setStep(5);
                  localStorage.setItem("onboardingStep", "5");
                  localStorage.setItem("userEmail", userEmail);
                } else {
                  // ready to proceed
                  navigate("/upload");
                  return;
                }
              }
            }
          } catch (error) {
            console.error("Error checking user profile:", error);
          }
        }
      }
    };

    initializeSignup();

    // Set up beforeunload event to clear session storage flag when browser is closed
    window.addEventListener("beforeunload", () => {
      sessionStorage.removeItem("hasOngoingSignup");
    });

    return () => {
      window.removeEventListener("beforeunload", () => {
        sessionStorage.removeItem("hasOngoingSignup");
      });
    };
  }, [searchParams, navigate]);

  useEffect(() => {
    if (step > 1 && email) {
      localStorage.setItem("onboardingStep", step.toString());
      localStorage.setItem("userEmail", email);
    }

    if (step > 5) {
      localStorage.removeItem("onboardingStep");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("tempPassword");
      sessionStorage.removeItem("hasOngoingSignup");
    }
  }, [step, email]);

  const handleVerifyEmail = async () => {
    setIsLoading(true);

    try {
      // Get current session to check authentication status
      const {
        data: { session },
        error: sessionError,
      } = await supabase.auth.getSession();

      if (sessionError) {
        console.error("Error getting session:", sessionError);
        toast.error("Unable to verify authentication status. Please try again.");
        setIsLoading(false);
        return;
      }

      // If no session exists, user needs to verify their email first
      if (!session || !session.user) {
        toast.error("Please verify your email by clicking the link sent to your inbox before proceeding.");
        setIsLoading(false);
        return;
      }

      // Check if email is confirmed using the user object from session
      if (!session.user.email_confirmed_at) {
        toast.error("Please verify your email by clicking the verification link sent to your inbox.");
        setIsLoading(false);
        return;
      }

      const userEmail = session.user.email;

      // Check if user has already completed onboarding
      const { data: userData, error: userError } = await supabase
        .from("agency_users")
        .select("phone_number, contact_name, country, full_address, document_urls, is_terms_and_conditions_selected, id")
        .eq("email", userEmail)
        .single();

      if (!userError && userData) {
        const typedUserData = userData as AgencyUserData & { id: string };
        
        // Check if all onboarding steps are complete
        const hasProfile = typedUserData.phone_number && typedUserData.contact_name && typedUserData.country && typedUserData.full_address;
        const hasDocuments = typedUserData.document_urls && 
          (typedUserData.document_urls as DocumentUrls)?.id && 
          (typedUserData.document_urls as DocumentUrls)?.license;
        const hasTerms = typedUserData.is_terms_and_conditions_selected;
        
        // Check if setup payment is complete
        const setupComplete = userData.id ? !(await needsSetupStep(userData.id)) : false;

        // If all steps are complete, user has already finished onboarding
        if (hasProfile && hasDocuments && setupComplete && hasTerms) {
          toast.info("You've already completed the signup process. Redirecting to login...");
          // Clear all signup-related storage
          localStorage.removeItem("signupFormEmail");
          localStorage.removeItem("signupFormPassword");
          localStorage.removeItem("onboardingStep");
          localStorage.removeItem("userEmail");
          localStorage.removeItem("tempPassword");
          sessionStorage.removeItem("hasOngoingSignup");
          await supabase.auth.signOut();
          navigate("/login");
          setIsLoading(false);
          return;
        }
      }

      // Email is verified, proceed to next step
      setIsEmailVerified(true);
      setStep(2);
      setEmailSent(false);
      // Clear signup form data from localStorage after email verification
      localStorage.removeItem("signupFormEmail");
      localStorage.removeItem("signupFormPassword");
      toast.success("Email verified successfully! Please continue with your profile setup.");
      sessionStorage.setItem("firstVisitToUpload", "true");

      // Send a welcome email after successful verification
      try {
        console.log("Sending welcome email to:", email);
      } catch (error) {
        console.error("Failed to send welcome email:", error);
      }
    } catch (error) {
      console.error("Failed to verify email:", error);
      toast.error("Failed to verify email status. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };
  const resendfunctionality = async () => {
    var password = localStorage.getItem("tempPassword");

    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin + "/signup",
        data: {
          // Additional user metadata if needed
        },
      },
    });
    if (authError) {
      // Check for specific Supabase auth errors
      if (authError.message.includes("User already registered")) {
        toast.error("Error occured while sending email try after a while.");
      } else {
        throw authError;
      }
      setIsLoading(false);
      return;
    }
    toast.success("Verification email sent! Please check your inbox.");
  };

  const nextStep = () => {
    // For step 1, we require email verification before proceeding
    if (step === 1) {
      if (!isEmailVerified) {
        toast.error("Please verify your email before continuing");
        return;
      }
    }

    if (step < 5) {
      setStep(step + 1);
      window.scrollTo(0, 0);
    } else {
      completeSignup();
    }
  };

  const prevStep = () => {
    if (step > 1) {
      if (step === 2) {
        localStorage.removeItem("onboardingStep");
        localStorage.removeItem("userEmail");
        localStorage.removeItem("tempPassword");
        sessionStorage.removeItem("hasOngoingSignup");
        sessionStorage.clear();
        localStorage.clear();
      }
      setStep(step - 1);
      window.scrollTo(0, 0);
    }
  };

  const completeSignup = () => {
    toast.success("Application submitted successfully!");
    localStorage.removeItem("onboardingStep");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("tempPassword");
    sessionStorage.removeItem("hasOngoingSignup");
    sessionStorage.setItem("firstVisitToUpload", "true");
    // Change navigation to /upload instead of /billing
    navigate("/upload");
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between mb-8 px-4 md:px-0">
        <div className="w-full flex items-center">
          {steps.map((s, idx) => (
            <div key={s.id} className="flex flex-col items-center flex-1">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2
                  ${
                    step >= s.id
                      ? "border-rea-red bg-rea-red text-white"
                      : "border-rea-snowgun-300 text-rea-snowgun-500"
                  }`}
              >
                {step > s.id ? <Check className="h-5 w-5" /> : s.id}
              </div>
              <span
                className={`text-xs mt-2 font-medium hidden md:block ${step >= s.id ? "text-rea-red" : "text-rea-snowgun-500"}`}
              >
                {s.title}
              </span>
              {idx < steps.length - 1 && (
                <div
                  className={`hidden md:block h-[2px] w-full absolute -z-10 left-0 right-0 mt-5 mx-auto 
                  ${step > idx + 1 ? "bg-rea-red" : "bg-rea-snowgun-200"}`}
                  style={{ transform: "translateX(50%)" }}
                />
              )}
            </div>
          ))}
        </div>
      </div>

      {step === 1 && !emailSent && (
        <Card className="border-rea-snowgun-200 shadow-sm">
          <CardHeader>
            <CardTitle className="text-2xl font-bold text-rea-snowgun-800">Create your account</CardTitle>
            <CardDescription>
              Enter your details to create an account and start the application process.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <EmailSignUpForm
              email={email}
              setEmail={setEmail}
              setEmailSent={setEmailSent}
              isLoading={isLoading}
              setIsLoading={setIsLoading}
            />
          </CardContent>
        </Card>
      )}

      {step === 1 && emailSent && (
        <Card className="border-rea-snowgun-200 shadow-sm">
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 rounded-full bg-rea-snowgun-50 flex items-center justify-center mb-4">
              <MailCheck className="h-8 w-8 text-rea-red" />
            </div>
            <CardTitle className="text-2xl font-bold text-rea-snowgun-800">Check your email</CardTitle>
            <CardDescription>
              We've sent a verification link to <strong>{email}</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-rea-snowgun-600 mb-6">
              Please check your inbox and click the verification link to continue. The link will expire in 24 hours.
              <br /><br />
              If you don't see the email, please check your spam or junk folder as well.
            </p>

            <Button
              onClick={handleVerifyEmail}
              className="bg-rea-red hover:bg-rea-red/90 text-white"
              disabled={isLoading}
            >
              {isLoading ? "Checking verification..." : "Continue After Email Verification"}
            </Button>

            <div className="mt-6 text-sm text-rea-snowgun-500">
              Didn't receive the email?{" "}
              <button onClick={resendfunctionality} className="text-rea-red hover:text-rea-red/80 font-medium">
                Resend verification email
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 2 && <AgencyDetailsForm onNext={nextStep} onBack={prevStep} email={email} />}

      {step === 3 && <DocumentUpload email={email} onNext={nextStep} onBack={prevStep} />}

      {step === 4 && <SetupFeeStep onBack={prevStep} />}

      {step === 5 && <TermsAgreement onNext={nextStep} onBack={prevStep} />}
    </div>
  );
};
