import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ChevronRight, Eye, EyeOff } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ForgotPasswordModal } from "./ForgotPasswordModal";
import { useQueryClient } from "@tanstack/react-query";

export const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [isAutoLoggingIn, setIsAutoLoggingIn] = useState(false);

  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Load remembered credentials and attempt auto-login on component mount
  useEffect(() => {
    const attemptAutoLogin = async () => {
      const rememberedEmail = localStorage.getItem("rememberedEmail");
      const rememberedPassword = localStorage.getItem("rememberedPassword");
      const rememberMeExpiry = localStorage.getItem("rememberMeExpiry");
      const isRememberMe = localStorage.getItem("rememberMe");
      const lastLoginTime = localStorage.getItem("lastLoginTime");
      const wasManualLogout = localStorage.getItem("wasManualLogout");

      if (isRememberMe === "true" && rememberedEmail && rememberMeExpiry) {
        const expiryTime = parseInt(rememberMeExpiry);
        const lastLogin = lastLoginTime ? parseInt(lastLoginTime) : 0;
        const now = Date.now();

        // Check if remember me period hasn't expired
        if (now < expiryTime) {
          // Pre-fill the form
          setEmail(rememberedEmail);
          setRememberMe(true);

          // If we have password and last login was within 7 days, and it wasn't a manual logout, auto-login
          if (rememberedPassword && now - lastLogin < 7 * 24 * 60 * 60 * 1000 && wasManualLogout !== "true") {
            setPassword(rememberedPassword);
            setIsAutoLoggingIn(true);

            try {
              const { data, error } = await supabase.auth.signInWithPassword({
                email: rememberedEmail,
                password: rememberedPassword,
              });

              if (error) {
                console.log("Auto-login failed:", error.message);
                // Clear stored password and cached data if auto-login fails
                localStorage.removeItem("rememberedPassword");
                queryClient.clear();
                setIsAutoLoggingIn(false);
                return;
              }

              if (data.user) {
                // Update last login time and clear manual logout flag
                localStorage.setItem("lastLoginTime", now.toString());
                localStorage.removeItem("wasManualLogout");
                toast.success("Welcome back!");
                sessionStorage.setItem("firstVisitToUpload", "true");
                await checkAuthAndRedirect(data.user.email!);
              }
            } catch (error) {
              console.error("Auto-login error:", error);
              localStorage.removeItem("rememberedPassword");
              queryClient.clear();
              setIsAutoLoggingIn(false);
            }
          } else if (rememberedPassword && wasManualLogout === "true") {
            // If it was a manual logout, pre-fill password but don't auto-login
            setPassword(rememberedPassword);
            localStorage.removeItem("wasManualLogout"); // Clear the flag after pre-filling
          }
        } else {
          // Clear expired remember me data, cached data, and reset form
          localStorage.removeItem("rememberMe");
          localStorage.removeItem("rememberMeExpiry");
          localStorage.removeItem("rememberedEmail");
          localStorage.removeItem("rememberedPassword");
          localStorage.removeItem("lastLoginTime");
          localStorage.removeItem("wasManualLogout");
          localStorage.removeItem("oauthRememberMe");
          queryClient.clear();

          // Reset form to empty state
          setEmail("");
          setPassword("");
          setRememberMe(false);
        }
      } else {
        // If no remember me data exists, ensure form is cleared and cache is cleared
        setEmail("");
        setPassword("");
        setRememberMe(false);
        queryClient.clear();
      }
    };

    attemptAutoLogin();
  }, [queryClient]);

  // Listen for changes in localStorage to detect when remember me data is cleared
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === "rememberMe" && e.newValue === null) {
        // Remember me data was cleared, reset the form and clear cache
        setEmail("");
        setPassword("");
        setRememberMe(false);
        queryClient.clear();
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [queryClient]);

  const forgotPasswordFunctionality = () => {};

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

  const checkAuthAndRedirect = async (userEmail: string) => {
    try {
      // Check if user has accepted terms and conditions
      const { data: userData, error } = await supabase.from("agency_users").select("*").eq("email", userEmail).single();

      if (error) {
        console.error("Error fetching user data:", error);
        // If user doesn't exist in agency_users table, redirect to step 2
        navigate("/signup?step=2");
        return;
      }

      // If user is verified, bypass all onboarding checks and go directly to main app
      if (userData.status === "verified") {
        navigate("/upload");
        return;
      }

      // For non-verified users, check completion steps
      // Check if terms and conditions are not accepted
      if (!userData.is_terms_and_conditions_selected) {
        toast.info("Please accept the terms and conditions to complete your registration.");
        navigate("/signup?step=5");
        return;
      }

      // Priority 1: Check basic profile details
      if (!userData.phone_number || !userData.contact_name || !userData.country || !userData.full_address) {
        toast.info("Please complete your agency profile.");
        navigate("/signup?step=2");
        return;
      }

      // Priority 2: Check document uploads (updated for new JSON structure)
      const documentUrls = userData.document_urls as any;
      if (
        !documentUrls ||
        !documentUrls.id ||
        !documentUrls.id.url ||
        !documentUrls.license ||
        !documentUrls.license.url
      ) {
        toast.info("Please upload your required documents.");
        navigate("/signup?step=3");
        return;
      }

      // Priority 3: Check payment method - query subscriptions table via agency_id
      const { data: agencyData } = await supabase
        .from("agency_users")
        .select("id")
        .eq("email", userData.email)
        .maybeSingle();

      if (agencyData) {
        const { data: subscriptionData } = await supabase
          .from("subscriptions")
          .select("stripe_customer_id, default_payment_method_id")
          .eq("agency_id", agencyData.id)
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
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      // Check if user exists and get auth details
      const authDetails = await checkAuthDetails(email);

      if (authDetails && authDetails.exists) {
        const { primaryProvider } = authDetails;

        // Check if this email was registered with OAuth instead of email/password
        if (primaryProvider === "azure") {
          toast.info("This email was registered using Microsoft. Please log in with Microsoft instead.");
          setIsLoading(false);
          return;
        }
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        if (error.message.includes("Invalid login credentials")) {
          toast.info("Invalid email or password. Please check your credentials and try again.");
        } else if (error.message.includes("Email not confirmed")) {
          toast.info("Please check your email and click the verification link before logging in.");
        } else {
          toast.info(error.message);
        }
        return;
      }

      if (data.user) {
        // Store remember me preference, email, and optionally password
        if (rememberMe) {
          const expiryTime = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
          const currentTime = Date.now();

          localStorage.setItem("rememberMe", "true");
          localStorage.setItem("rememberMeExpiry", expiryTime.toString());
          localStorage.setItem("rememberedEmail", email);
          localStorage.setItem("rememberedPassword", password); // Store password for auto-login
          localStorage.setItem("lastLoginTime", currentTime.toString());
          localStorage.removeItem("wasManualLogout"); // Clear any previous manual logout flag
        } else {
          // Clear all remember me data and cached data
          localStorage.removeItem("rememberMe");
          localStorage.removeItem("rememberMeExpiry");
          localStorage.removeItem("rememberedEmail");
          localStorage.removeItem("rememberedPassword");
          localStorage.removeItem("lastLoginTime");
          localStorage.removeItem("wasManualLogout");
          localStorage.removeItem("oauthRememberMe");
          queryClient.clear();
        }

        toast.success("Welcome back!");
        sessionStorage.setItem("firstVisitToUpload", "true");
        // Check user completion status and redirect accordingly
        await checkAuthAndRedirect(data.user.email!);
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.info("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const navigateToSignUp = () => {
    localStorage.removeItem("onboardingStep");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("tempPassword");
    sessionStorage.removeItem("hasOngoingSignup");
    sessionStorage.clear();
    localStorage.clear();
    queryClient.clear();

    navigate("/signup");
  };

  const handleOAuthLogin = async (provider: "azure") => {
    try {
      const customScope = provider === "azure" ? { scopes: "openid profile email offline_access User.Read" } : {};

      setIsLoading(true);

      // Store remember me preference for OAuth login
      if (rememberMe) {
        const expiryTime = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
        localStorage.setItem("rememberMe", "true");
        localStorage.setItem("rememberMeExpiry", expiryTime.toString());
        // For OAuth, we'll store the preference but can't pre-fill email
        localStorage.setItem("oauthRememberMe", "true");
        localStorage.setItem("lastLoginTime", Date.now().toString());
        localStorage.removeItem("wasManualLogout"); // Clear any previous manual logout flag
      } else {
        localStorage.removeItem("rememberMe");
        localStorage.removeItem("rememberMeExpiry");
        localStorage.removeItem("rememberedEmail");
        localStorage.removeItem("rememberedPassword");
        localStorage.removeItem("lastLoginTime");
        localStorage.removeItem("oauthRememberMe");
        localStorage.removeItem("wasManualLogout");
        queryClient.clear();
      }

      const { data, error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          ...customScope,
          redirectTo: `${window.location.origin}/signup?oauth=true`,
          queryParams: {
            access_type: "offline",
            prompt: "consent",
          },
        },
      });

      if (error) {
        toast.error(error.message);
        return;
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  // Show loading state during auto-login attempt
  if (isAutoLoggingIn) {
    return (
      <Card className="border-rea-snowgun-200 shadow-sm">
        <CardContent className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rea-red mx-auto mb-4"></div>
            <p className="text-rea-snowgun-600">Signing you in automatically...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-rea-snowgun-200 shadow-sm">
      <CardHeader>
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-rea-snowgun-800 mb-2">Welcome back</h2>
          <p className="text-rea-snowgun-500">Log in to your REA GPN account</p>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleEmailLogin} className="space-y-4">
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
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                disabled={isLoading}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
                disabled={isLoading}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="rememberMe"
              checked={rememberMe}
              onCheckedChange={(checked) => setRememberMe(checked as boolean)}
              disabled={isLoading}
            />
            <Label htmlFor="rememberMe" className="text-sm text-rea-snowgun-600 cursor-pointer">
              Remember me for 30 days
            </Label>
          </div>

          <Button type="submit" className="w-full bg-rea-red hover:bg-rea-red/90 text-white" disabled={isLoading}>
            {isLoading ? "Signing in..." : "Sign in"}
            {!isLoading && <ChevronRight className="ml-1 h-4 w-4" />}
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-rea-snowgun-600">
          Don't have an account?{" "}
          <Label onClick={navigateToSignUp} className="text-rea-red hover:text-rea-red/80 font-medium">
            Sign up
          </Label>
        </div>

        <div className="mt-4 text-center text-sm text-rea-snowgun-600">
          <Label onClick={() => setShowForgotPassword(true)} className="text-rea-red hover:text-rea-red/80 font-medium">
            Forgot your password?
          </Label>
        </div>
        <ForgotPasswordModal open={showForgotPassword} onOpenChange={setShowForgotPassword} />
      </CardContent>
    </Card>
  );
};
