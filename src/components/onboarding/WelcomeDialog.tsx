import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export const WelcomeDialog = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem("hasSeenWelcomeDialog");
    if (!hasSeenWelcome) {
      setIsOpen(true);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem("hasSeenWelcomeDialog", "true");
    setIsOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md overflow-hidden">
        <div className="bg-muted/50 -mx-6 -mt-6 px-6 pt-6 pb-4 mb-2 border-b border-border">
          <DialogHeader>
            <DialogTitle className="text-lg">Welcome to GetAd!</DialogTitle>
            <DialogDescription>
              Your account has been created successfully.
            </DialogDescription>
          </DialogHeader>
        </div>

        <div className="space-y-4">
          <div className="bg-muted/30 border border-border rounded-lg p-4">
            <h4 className="font-medium text-foreground text-sm mb-1">Account Pending Verification</h4>
            <p className="text-muted-foreground text-sm">
              Our team will verify your agency within 24-48 hours. Once approved, you'll be able to upload and manage your listings.
            </p>
          </div>

          <p className="text-muted-foreground text-sm">
            Feel free to explore the platform while you wait.
          </p>

          <Button 
            onClick={handleClose} 
            className="w-full shadow-[0_0_15px_rgba(0,0,0,0.1)] hover:shadow-[0_0_20px_rgba(0,0,0,0.15)] transition-shadow"
          >
            Get Started
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default WelcomeDialog;
