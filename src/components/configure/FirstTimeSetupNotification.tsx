import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Settings, X } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const FirstTimeSetupNotification = () => {
  const [showNotification, setShowNotification] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user has completed first-time setup
    const hasSeenSetup = localStorage.getItem("hasCompletedListingsSetup");
    if (!hasSeenSetup) {
      setShowNotification(true);
    }
  }, []);

  const handleGoToSetup = () => {
    setShowNotification(false);
    navigate("/configure-listings");
  };

  const handleDismiss = () => {
    setShowNotification(false);
    // Mark as seen so it doesn't show again
    localStorage.setItem("hasCompletedListingsSetup", "true");
  };

  if (!showNotification) return null;

  return (
    <div className="fixed top-20 right-4 z-50 max-w-md animate-in slide-in-from-right">
      <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950 dark:border-orange-800">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600 dark:text-orange-400" />
              <CardTitle className="text-lg text-orange-800 dark:text-orange-200">
                Setup Required
              </CardTitle>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleDismiss}
              className="h-6 w-6 p-0 text-orange-600 hover:text-orange-800"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <CardDescription className="text-orange-700 dark:text-orange-300">
            Configure your default agents and listing preferences
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-0">
          <p className="text-sm text-orange-700 dark:text-orange-300 mb-4">
            To ensure all your listings have proper contact information, please configure your default agents and contact preferences.
          </p>
          <div className="flex gap-2">
            <Button 
              onClick={handleGoToSetup} 
              className="bg-orange-600 hover:bg-orange-700 text-white"
              size="sm"
            >
              <Settings className="h-4 w-4 mr-2" />
              Configure Now
            </Button>
            <Button 
              variant="outline" 
              onClick={handleDismiss}
              size="sm"
              className="text-orange-700 border-orange-300 hover:bg-orange-100"
            >
              Later
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};