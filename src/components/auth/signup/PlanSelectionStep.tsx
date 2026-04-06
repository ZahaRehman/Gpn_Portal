import { PaymentMethodStep } from "./PaymentMethodStep";

interface PlanSelectionStepProps {
  onSuccess?: () => void;
  onBack?: () => void;
}

// Re-export PaymentMethodStep as PlanSelectionStep for backward compatibility
// The "plan selection" step is now just collecting payment method since we have a single billing model
export const PlanSelectionStep = ({ onSuccess, onBack }: PlanSelectionStepProps) => {
  return <PaymentMethodStep onSuccess={onSuccess} onBack={onBack} />;
};