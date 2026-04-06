
import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import NotFound from "./pages/NotFound";
import SignUp from "./pages/SignUp";
import Login from "./pages/Login";
import UploadPage from "./pages/UploadPage";
import AddPropertyPage from "./pages/AddPropertyPage";
import PublicFaqPage from "./pages/PublicFaqPage";

// New imports for the additional routes
import ListingsPage from "./pages/ListingsPage";
import ErrorReportsPage from "./pages/ErrorReportsPage";
import BoostListingsPage from "./pages/BoostListingsPage";
import CrmPage from "./pages/CrmPage";
import BillingPage from "./pages/BillingPage";
import UsersPage from "./pages/UsersPage";
import SettingsPage from "./pages/SettingsPage";
import HelpPage from "./pages/HelpPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";
import TermsConditionsPage from "./pages/TermsConditionsPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import EditPropertyPage from "./pages/EditPropertyPage";
import UpdatePaymentMethodPage from "./pages/UpdatePaymentMethodPage";
import ConfigureListingsPage from "./pages/ConfigureListingsPage";
import BillingSuccessPage from "./pages/BillingSuccessPage";
import BillingFailedPage from "./pages/BillingFailedPage";
import EditListingContentPage from "./pages/EditListingContentPage";

const queryClient = new QueryClient();

const App = () => (
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/signup/reset" element={<Navigate to="/signup?reset=true" replace />} />
            <Route path="/login" element={<Login />} />
            <Route path="/upload" element={<UploadPage />} />
            <Route path="/add-property" element={<AddPropertyPage />} />
            <Route path="/listings" element={<ListingsPage />} />
            <Route path="/listings/edit/:id" element={<Navigate to="/listings" replace />} />
            <Route path="/listings/edit-content/:id" element={<EditListingContentPage />} />
            <Route path="/configure-listings" element={<ConfigureListingsPage />} />
            <Route path="/errors" element={<ErrorReportsPage />} />
            <Route path="/boost" element={<BoostListingsPage />} />
            <Route path="/crm" element={<CrmPage />} />
            <Route path="/billing" element={<BillingPage />} />
            <Route path="/billing/success" element={<BillingSuccessPage />} />
            <Route path="/billing/failed" element={<BillingFailedPage />} />
            <Route path="/update-payment-method" element={<UpdatePaymentMethodPage />} />
            <Route path="/users" element={<UsersPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/help" element={<HelpPage />} />
            <Route path="/faq" element={<PublicFaqPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/terms-conditions" element={<TermsConditionsPage />} />
            <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />

            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </React.StrictMode>
);

export default App;
