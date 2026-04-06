import { useState, useEffect } from "react";
import { Elements, CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

const stripePromise = loadStripe(
  "pk_live_51Q7T8xKrW30zxECn4c01es8uHTWueHQpqzUxXBI4xPRjxtqAbcpmTe4EOw67YW3W3FpEZ9h3Qyq4rAIBeRcSy5Rp00kIuLnYzg",
);

interface PaymentMethodFormProps {
  email: string;
  onSuccess: () => void;
  onBack: () => void;
  isUpdateFlow?: boolean;
}

interface PaymentFormInnerProps extends PaymentMethodFormProps {
  clientSecret: string;
}

const cardElementOptions = {
  style: {
    base: {
      fontSize: "16px",
      color: "#1f2937",
      "::placeholder": {
        color: "#9ca3af",
      },
      fontFamily: "system-ui, -apple-system, sans-serif",
    },
    invalid: {
      color: "#dc2626",
      iconColor: "#dc2626",
    },
  },
  hidePostalCode: true,
};

const PaymentForm = ({ email, onSuccess, onBack, isUpdateFlow = false, clientSecret }: PaymentFormInnerProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [cardComplete, setCardComplete] = useState(false);
  const [cardError, setCardError] = useState<string | null>(null);
  const stripe = useStripe();
  const elements = useElements();

  const savePaymentMethodIdToUser = async (paymentMethodId: string) => {
    const { data: agencyData, error: agencyError } = await supabase
      .from("agency_users")
      .select("id")
      .eq("email", email)
      .single();

    if (agencyError) throw new Error("Failed to get agency data: " + agencyError.message);

    const { data: existingSubscription } = await supabase
      .from("subscriptions")
      .select("id")
      .eq("agency_id", agencyData.id)
      .maybeSingle();

    if (existingSubscription) {
      const { error } = await supabase
        .from("subscriptions")
        .update({ default_payment_method_id: paymentMethodId })
        .eq("agency_id", agencyData.id);
      if (error) throw new Error("Failed to save payment method: " + error.message);
    } else {
      console.log("No existing subscription found - payment method will be saved during checkout");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) {
      toast.error("Payment form not ready. Please wait and try again.");
      return;
    }

    const cardElement = elements.getElement(CardElement);
    if (!cardElement) {
      toast.error("Card element not found. Please refresh and try again.");
      return;
    }

    setIsLoading(true);
    try {
      const { setupIntent, error: stripeError } = await stripe.confirmCardSetup(clientSecret, {
        payment_method: {
          card: cardElement,
        },
      });

      if (stripeError) {
        toast.error(stripeError.message);
        setIsLoading(false);
        return;
      }

      if (setupIntent && setupIntent.payment_method) {
        const paymentMethodId =
          typeof setupIntent.payment_method === "string" ? setupIntent.payment_method : setupIntent.payment_method.id;

        await savePaymentMethodIdToUser(paymentMethodId);

        toast.success(isUpdateFlow ? "Payment method updated successfully!" : "Card added successfully!");
        onSuccess?.();
      } else {
        toast.error("Payment method not found in Stripe setup intent.");
      }
    } catch (error: any) {
      console.error("Error setting up payment method:", error);
      toast.error(error.message || "An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-gray-200 shadow-sm">
      <CardHeader className="pb-4">
        <CardTitle className="text-xl font-bold text-gray-800">
          {isUpdateFlow ? "Update Payment Method" : "Enter Card Details"}
        </CardTitle>
        <CardDescription>
          {isUpdateFlow ? "Update your card details" : "Your card will be saved securely for future billing"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="border rounded-lg p-4 bg-white min-h-[50px]">
            <CardElement
              options={cardElementOptions}
              onChange={(e) => {
                setCardComplete(e.complete);
                setCardError(e.error?.message || null);
              }}
            />
          </div>
          {cardError && <p className="text-sm text-red-600">{cardError}</p>}
          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              disabled={isLoading || !cardComplete}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isLoading ? "Processing..." : isUpdateFlow ? "Update Card" : "Add Card"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
};

export const PaymentMethodWrapper = (props: PaymentMethodFormProps) => {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSetupIntent = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const { data, error } = await supabase.functions.invoke("create-setup-intent", {
        body: { email: props.email },
      });

      if (error) throw error;

      if (!data?.clientSecret) {
        throw new Error("No client secret returned from server");
      }

      console.log("Setup intent created successfully");
      setClientSecret(data.clientSecret);
    } catch (error: any) {
      console.error("Error creating setup intent:", error);
      setError("Failed to initialize payment form. Please refresh and try again.");
      toast.error("Failed to initialize payment form. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSetupIntent();
  }, [props.email]);

  if (isLoading) {
    return (
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="py-10">
          <div className="flex flex-col items-center justify-center">
            <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600">Loading payment form...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error || !clientSecret) {
    return (
      <Card className="border-gray-200 shadow-sm">
        <CardContent className="py-10">
          <div className="flex flex-col items-center justify-center text-center">
            <p className="text-red-600 mb-4">{error || "Failed to load payment form"}</p>
            <Button onClick={fetchSetupIntent} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Elements stripe={stripePromise}>
      <PaymentForm {...props} clientSecret={clientSecret} />
    </Elements>
  );
};

export default PaymentMethodWrapper;
