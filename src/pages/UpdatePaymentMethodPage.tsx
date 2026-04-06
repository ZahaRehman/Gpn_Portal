
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/layout/MainContent";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { PaymentMethodWrapper } from "@/components/auth/PaymentMethodForm";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAgencyStatus } from "@/hooks/useAgencyStatus";

const UpdatePaymentMethodPage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const { data: agencyStatus, isLoading: isLoadingAgency } = useAgencyStatus();

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSuccess = () => {
    toast.success("Payment method updated successfully!");
    navigate("/billing");
  };

  const handleBack = () => {
    navigate("/billing");
  };

  if (isLoadingAgency) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header toggleSidebar={toggleSidebar} isLoggedIn={true} />
        <Sidebar isOpen={sidebarOpen} toggle={toggleSidebar} />
        <MainContent sidebarOpen={sidebarOpen}>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="w-12 h-12 border-4 border-rea-red border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-gray-600">Loading...</p>
            </div>
          </div>
        </MainContent>
      </div>
    );
  }

  if (!agencyStatus?.email) {
    navigate("/login");
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header toggleSidebar={toggleSidebar} isLoggedIn={true} />
      <Sidebar isOpen={sidebarOpen} toggle={toggleSidebar} />
      <MainContent sidebarOpen={sidebarOpen}>
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={handleBack}
            className="mb-4 text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Billing
          </Button>
          <h1 className="text-3xl font-medium text-gray-900">
            Update Payment Method
          </h1>
          <p className="text-gray-600 mt-2">
            Update your payment method to continue your subscription
          </p>
        </div>

        <div className="max-w-2xl">
          <PaymentMethodWrapper
            email={agencyStatus.email}
            onSuccess={handleSuccess}
            onBack={handleBack}
            isUpdateFlow={true}
          />
        </div>
      </MainContent>
    </div>
  );
};

export default UpdatePaymentMethodPage;
