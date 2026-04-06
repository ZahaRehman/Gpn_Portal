
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ResetSignupDialogProps {
  open: boolean;
  setOpen: (open: boolean) => void;
}

export function ResetSignupDialog({ open, setOpen }: ResetSignupDialogProps) {
  const navigate = useNavigate();

  const handleReset = async () => {
    // Sign out current user if any
    await supabase.auth.signOut();
    
    // Clear all localStorage data related to onboarding
    localStorage.removeItem("onboardingStep");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("tempPassword");
    
    // Close dialog
    setOpen(false);
    
    // Redirect to signup with fresh state
    navigate('/signup', { replace: true });
    
    toast.success("Signup reset successfully");
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Reset signup process?</AlertDialogTitle>
          <AlertDialogDescription>
            This will clear all your progress and let you start a new signup with a different email.
            Any existing data will not be deleted from our systems.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleReset}>
            Reset Signup
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
