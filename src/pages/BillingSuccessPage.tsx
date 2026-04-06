import { useEffect } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, CreditCard, Calendar, ArrowRight, ArrowLeft } from "lucide-react";
import { toast } from "sonner";

const BillingSuccessPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get("session_id");

  useEffect(() => {
    if (sessionId) {
      toast.success("Setup fee paid successfully! Your card has been saved.");
    }
  }, [sessionId]);

  const handleContinue = () => {
    // Clear localStorage
    localStorage.removeItem("selectedTier");
    localStorage.removeItem("selectedPlanSummary");

    // Continue to terms agreement step
    navigate("/signup?step=5");
  };

  return (
    <div className="min-h-screen bg-rea-snowgun-50">
      {/* Simple header without sidebar */}
      <header className="bg-white border-b border-rea-snowgun-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img 
              src="/rea-group-logo.svg" 
              alt="REA Group" 
              className="h-8"
            />
          </Link>
          <Link 
            to="/" 
            className="text-sm text-rea-snowgun-600 hover:text-rea-snowgun-800 flex items-center gap-1"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="py-12 px-6">
        <div className="max-w-lg mx-auto">
          <Card className="text-center">
            <CardHeader>
              <div className="mx-auto mb-4 w-16 h-16 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
              <CardTitle className="text-2xl text-green-600">Setup Fee Paid!</CardTitle>
              <CardDescription>Your account is almost ready. Just one more step to go.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Payment Summary */}
              <div className="bg-muted/50 rounded-lg p-4 text-left space-y-3">
                <h3 className="font-semibold flex items-center gap-2">
                  <CreditCard className="w-4 h-4" />
                  Payment Summary
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Setup Fee</span>
                    <span className="font-medium">$320.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <span className="text-green-600 font-medium">Paid ✓</span>
                  </div>
                </div>
              </div>

              {/* What's Next */}
              <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-4 text-left space-y-3">
                <h3 className="font-semibold flex items-center gap-2 text-blue-900 dark:text-blue-100">
                  <Calendar className="w-4 h-4" />
                  What Happens Next
                </h3>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                    <span>Your card has been securely saved for future billing.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                    <span>The $320 one-off setup fee will be charged after your account is approved.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 mt-0.5 text-green-600 flex-shrink-0" />
                    <span>
                      Your monthly subscription ($165/month + usage) will start when you upload your first listing.
                    </span>
                  </li>
                </ul>
              </div>

              <Button onClick={handleContinue} className="w-full bg-rea-red hover:bg-rea-red/90" size="lg">
                Continue to Final Step
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>

              <p className="text-xs text-muted-foreground">
                One more step: Accept the terms and conditions to complete your registration.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
};

export default BillingSuccessPage;
