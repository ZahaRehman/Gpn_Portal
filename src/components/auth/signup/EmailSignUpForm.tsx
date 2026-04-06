import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface EmailSignUpFormProps {
  email: string;
  setEmail: (email: string) => void;
  setEmailSent: (sent: boolean) => void;
  isLoading: boolean;
  setIsLoading: (loading: boolean) => void;
}

export const EmailSignUpForm = ({ email, setEmail, setEmailSent, isLoading, setIsLoading }: EmailSignUpFormProps) => {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // Load saved form data from localStorage on mount
  useEffect(() => {
    const savedEmail = localStorage.getItem("signupFormEmail");
    const savedPassword = localStorage.getItem("signupFormPassword");

    // Only restore email if parent hasn't set it yet
    if (savedEmail && !email) {
      setEmail(savedEmail);
    }
    // Restore password from localStorage
    if (savedPassword) {
      setPassword(savedPassword);
    }
  }, []); // Only run on mount

  // Save email to localStorage whenever it changes
  useEffect(() => {
    if (email) {
      localStorage.setItem("signupFormEmail", email);
    }
  }, [email]);

  // Save password to localStorage whenever it changes
  useEffect(() => {
    if (password) {
      localStorage.setItem("signupFormPassword", password);
    } else {
      // Clear password from localStorage if it's cleared
      localStorage.removeItem("signupFormPassword");
    }
  }, [password]);

  const checkAuthDetails = async (email: string) => {
    try {
      const { data, error } = await supabase.functions.invoke("check-auth-details", {
        body: { email },
      });

      if (error) {
        console.error("Error checking auth details:", error);
        // Return a structure that indicates we couldn't check, but don't block signup
        return { exists: false, error: true };
      }

      return data;
    } catch (error) {
      console.error("Error checking auth details:", error);
      // Return a structure that indicates we couldn't check, but don't block signup
      return { exists: false, error: true };
    }
  };

  const handleCreateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      // Check if email already exists and what providers it uses
      const authDetails = await checkAuthDetails(email);

      // Check if account exists and has completed agency setup
      if (authDetails && authDetails.exists === true) {
        // If agency_users record exists, this is a complete signup - block new signup
        if (authDetails.hasAgencyRecord === true) {
          const { primaryProvider } = authDetails;
          let errorMessage = "";

          if (primaryProvider === "email") {
            errorMessage = "An account with this email already exists. Please log in instead.";
          } else if (primaryProvider === "google") {
            errorMessage =
              "An account with this email already exists and was created using Google. Please log in using Google.";
          } else if (primaryProvider === "microsoft") {
            errorMessage =
              "An account with this email already exists and was created using Microsoft. Please log in using Microsoft.";
          } else {
            errorMessage = "An account with this email already exists. Please log in instead.";
          }

          console.log("Duplicate account detected (complete signup):", { email, primaryProvider, errorMessage });
          setError(errorMessage);
          toast.error(errorMessage);
          setIsLoading(false);
          return;
        }
        // If auth user exists but no agency_users record, allow signup to continue
        // This means they started signup but didn't complete it - they can continue onboarding
        console.log("Incomplete signup detected - allowing signup to continue:", { email, hasAgencyRecord: false });
      }

      console.log("Auth details check result:", authDetails);

      // Track if this is an incomplete signup (auth exists but no agency record)
      const isIncompleteSignup = authDetails && authDetails.exists === true && authDetails.hasAgencyRecord === false;

      // Attempt to sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin + "/signup?step=2",
          data: {
            // Additional user metadata if needed
          },
        },
      });

      if (authError) {
        // Use Supabase error codes for reliable detection
        const errorCode = (authError as any).code;
        let errorMessage = "";

        console.log("Supabase signup error:", {
          errorCode,
          message: authError.message,
          error: authError,
          isIncompleteSignup,
        });

        switch (errorCode) {
          case "weak_password":
            errorMessage =
              "Password is too weak. Please use at least 8 characters with uppercase, number, and special character.";
            break;
          case "email_exists":
          case "user_already_exists":
            // If this is an incomplete signup, try to sign them in to continue onboarding
            if (isIncompleteSignup) {
              console.log("Attempting to sign in incomplete signup user to continue onboarding");
              const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
                email,
                password,
              });

              if (signInError) {
                // Wrong password or other sign-in error
                errorMessage =
                  "An account with this email exists but the password is incorrect. Please use the correct password or reset it.";
              } else {
                // Successfully signed in - they can continue onboarding
                console.log("Successfully signed in incomplete signup user, redirecting to continue onboarding");
                setError("");
                localStorage.setItem("tempPassword", password);
                localStorage.setItem("signupFormEmail", email);
                localStorage.setItem("signupFormPassword", password);
                setEmailSent(true);
                toast.success("Continuing your signup. Please complete your profile.");
                setIsLoading(false);
                return;
              }
            } else {
              errorMessage = "An account with this email already exists. Please log in instead.";
            }
            break;
          case "signup_disabled":
            errorMessage = "An account with this email already exists. Please log in instead.";
            break;
          case "over_email_send_rate_limit":
            errorMessage = "Too many signup attempts. Please wait a few minutes before trying again.";
            break;
          case "email_provider_disabled":
            errorMessage = "Email signup is currently disabled. Please try another method.";
            break;
          case "invalid_credentials":
            errorMessage = "Invalid email or password format. Please check your inputs.";
            break;
          case "validation_failed":
            errorMessage =
              "Password does not meet requirements. Use at least 8 characters with uppercase, number, and special character.";
            break;
          default:
            // Fallback to message-based detection for older Supabase versions
            const errorMessageLower = authError.message?.toLowerCase() || "";
            if (
              errorMessageLower.includes("user already registered") ||
              errorMessageLower.includes("already exists") ||
              errorMessageLower.includes("email already") ||
              errorMessageLower.includes("user already")
            ) {
              errorMessage = "An account with this email already exists. Please log in instead.";
            } else if (
              errorMessageLower.includes("password") &&
              (errorMessageLower.includes("weak") ||
                errorMessageLower.includes("strength") ||
                errorMessageLower.includes("characters"))
            ) {
              errorMessage =
                "Password is too weak. Please use at least 8 characters with uppercase, number, and special character.";
            } else if (errorMessageLower.includes("rate limit") || errorMessageLower.includes("too many")) {
              errorMessage = "Too many attempts. Please wait a few minutes before trying again.";
            } else {
              errorMessage = authError.message || "An error occurred during signup. Please try again.";
            }
        }

        console.log("Setting error message from Supabase:", errorMessage);
        setError(errorMessage);
        toast.error(errorMessage);
        setIsLoading(false);
        return;
      }

      // Check if signup succeeded but user is null (can happen with existing emails in some Supabase configs)
      if (!authData.user) {
        // If this is an incomplete signup, try to sign them in to continue onboarding
        if (isIncompleteSignup) {
          console.log("Signup returned no user but incomplete signup detected, attempting sign in");
          const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password,
          });

          if (signInError) {
            // Wrong password or other sign-in error
            const errorMessage =
              "An account with this email exists but the password is incorrect. Please use the correct password or reset it.";
            setError(errorMessage);
            toast.error(errorMessage);
            setIsLoading(false);
            return;
          } else {
            // Successfully signed in - they can continue onboarding
            console.log("Successfully signed in incomplete signup user, redirecting to continue onboarding");
            setError("");
            localStorage.setItem("tempPassword", password);
            localStorage.setItem("signupFormEmail", email);
            localStorage.setItem("signupFormPassword", password);
            setEmailSent(true);
            toast.success("Continuing your signup. Please complete your profile.");
            setIsLoading(false);
            return;
          }
        }

        // Double-check if account exists
        const recheckAuthDetails = await checkAuthDetails(email);
        if (recheckAuthDetails && recheckAuthDetails.exists === true && recheckAuthDetails.hasAgencyRecord === true) {
          const errorMessage = "An account with this email already exists. Please log in instead.";
          setError(errorMessage);
          toast.error(errorMessage);
          setIsLoading(false);
          return;
        }

        // If we can't verify, show a generic error but also check for common duplicate scenarios
        const errorMessage =
          "User creation failed. This email may already be registered. Please try logging in instead.";
        setError(errorMessage);
        toast.error(errorMessage);
        setIsLoading(false);
        return;
      }

      // Success - clear any previous errors
      setError("");
      localStorage.setItem("tempPassword", password);
      // Keep form data in localStorage until email is verified
      localStorage.setItem("signupFormEmail", email);
      localStorage.setItem("signupFormPassword", password);

      setEmailSent(true);
      toast.success("Verification email sent! Please check your inbox.");
    } catch (error: any) {
      console.error("Signup error:", error);
      const errorMessage =
        error?.message?.includes("already exists") || error?.message?.includes("already registered")
          ? "An account with this email already exists. Please log in instead."
          : "An unexpected error occurred during signup. Please try again.";
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleCreateAccount} className="space-y-6">
      {error && (
        <Alert variant="destructive">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          placeholder="your@email.com"
          required
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            localStorage.setItem("signupFormEmail", e.target.value);
            // Clear error when user starts typing
            if (error) {
              setError("");
            }
          }}
          className="bg-white border-rea-snowgun-200"
        />
        <p className="text-xs text-rea-snowgun-500">We'll send a verification link to this email</p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          type="password"
          placeholder="••••••••"
          required
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            localStorage.setItem("signupFormPassword", e.target.value);
            // Clear error when user starts typing
            if (error) {
              setError("");
            }
          }}
          className="bg-white border-rea-snowgun-200"
        />
        <p className="text-xs text-rea-snowgun-500">
          Must be at least 8 characters with 1 uppercase letter, 1 number, and 1 special character
        </p>
      </div>

      <div className="flex items-center gap-3 border rounded p-3 border-rea-snowgun-200 bg-rea-snowgun-50">
        <div className="flex-shrink-0">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path
              d="M11 17H13V11H11V17ZM12 9C12.2833 9 12.5208 8.904 12.7125 8.712C12.9042 8.52 13 8.28267 13 8C13 7.71667 12.9042 7.479 12.7125 7.287C12.5208 7.095 12.2833 6.99933 12 7C11.7167 7 11.4792 7.095 11.2875 7.287C11.0958 7.479 11 7.71667 11 8C11 8.28267 11.0958 8.52 11.2875 8.712C11.4792 8.904 11.7167 9 12 9ZM12 22C10.6167 22 9.31667 21.7375 8.1 21.2125C6.88333 20.6875 5.825 19.975 4.925 19.075C4.025 18.175 3.3125 17.1167 2.7875 15.9C2.2625 14.6833 2 13.3833 2 12C2 10.6167 2.2625 9.31667 2.7875 8.1C3.3125 6.88333 4.025 5.825 4.925 4.925C5.825 4.025 6.88333 3.3125 8.1 2.7875C9.31667 2.2625 10.6167 2 12 2C13.3833 2 14.6833 2.2625 15.9 2.7875C17.1167 3.3125 18.175 4.025 19.075 4.925C19.975 5.825 20.6875 6.88333 21.2125 8.1C21.7375 9.31667 22 10.6167 22 12C22 13.3833 21.7375 14.6833 21.2125 15.9C20.6875 17.1167 19.975 18.175 19.075 19.075C18.175 19.975 17.1167 20.6875 15.9 21.2125C14.6833 21.7375 13.3833 22 12 22Z"
              fill="#DC143C"
            />
          </svg>
        </div>
        <p className="text-sm text-rea-snowgun-700">
          By creating an account, you agree to the{" "}
          <a
            href="/terms-conditions"
            target="_blank"
            rel="noopener noreferrer"
            className="text-rea-red hover:text-rea-red/80 underline"
          >
            Terms & Conditions
          </a>{" "}
          and{" "}
          <a
            href="/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-rea-red hover:text-rea-red/80 underline"
          >
            Privacy Policy
          </a>{" "}
          of this service.
        </p>
      </div>

      <div className="pt-4">
        <Button type="submit" className="w-full bg-rea-red hover:bg-rea-red/90 text-white" disabled={isLoading}>
          {isLoading ? "Creating Account..." : "Create Account & Send Verification Email"}
        </Button>
      </div>

      <div className="text-center pt-2">
        <p className="text-sm text-rea-snowgun-500">
          Already have an account?{" "}
          <a href="/login" className="text-rea-red hover:text-rea-red/80 font-medium">
            Log in
          </a>
        </p>
      </div>
    </form>
  );
};
