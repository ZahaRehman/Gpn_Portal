import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/layout/Header";
import { Sidebar } from "@/components/layout/Sidebar";
import { MainContent } from "@/components/layout/MainContent";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  CreditCard,
  Download,
  Receipt,
  Loader2,
  FileText,
} from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAgencyStatus } from "@/hooks/useAgencyStatus";
import { useListingsCount } from "@/hooks/useListingsCount";
import { PageHelpButton } from "@/components/help/PageHelpButton";
import { billingPageHelp } from "@/components/help/helpContent";
import { BillingOverview } from "@/components/billing/BillingOverview";
import { PricingSlabsTable } from "@/components/billing/PricingSlabsTable";
import { BillingCalculator } from "@/components/billing/BillingCalculator";

const BillingPage = () => {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();

  const [cardDetails, setCardDetails] = useState<{
    brand: string | undefined;
    last4: string | undefined;
    expMonth: number | undefined;
    expYear: number | undefined;
  } | null>(null);
  const [isLoadingCard, setIsLoadingCard] = useState(true);

  const [contactInfo, setContactInfo] = useState({
    name: "",
    email: "",
    phone: "",
  });
  const [isLoadingContact, setIsLoadingContact] = useState(true);

  const [transactions, setTransactions] = useState<
    Array<{
      id: string;
      type: "invoice" | "payment";
      number: string | null;
      date: string;
      amount: number;
      status: string;
      currency: string | null;
      url: string | null;
      pdf: string | null;
    }>
  >([]);

  const [subInfo, setSubInfo] = useState<{
    status: string | null;
    monthly_subscription_active: boolean | null;
    current_period_start: string | null;
    current_period_end: string | null;
  } | null>(null);
  const [isLoadingSubInfo, setIsLoadingSubInfo] = useState(true);
  const [isLoadingTransactions, setIsLoadingTransactions] = useState(true);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const { data: agencyStatus, isLoading: isLoadingAgency } = useAgencyStatus();
  const { data: listingsCount, isLoading: isLoadingListings } = useListingsCount();

  const currentListings = listingsCount || 0;

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Check authentication
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        navigate('/login');
        return;
      }
      setIsCheckingAuth(false);
    };
    checkAuth();
  }, [navigate]);

  // Fetch subscription info
  useEffect(() => {
    const fetchSubInfo = async () => {
      if (!agencyStatus || isLoadingAgency) return;
      setIsLoadingSubInfo(true);
      try {
        const { data, error } = await supabase
          .from("subscriptions")
          .select("status, monthly_subscription_active, current_period_start, current_period_end")
          .eq("agency_id", agencyStatus.id)
          .maybeSingle();

        if (!error) setSubInfo(data);
      } catch (e) {
        console.error("fetchSubInfo error", e);
      } finally {
        setIsLoadingSubInfo(false);
      }
    };
    fetchSubInfo();
  }, [agencyStatus, isLoadingAgency]);

  // Fetch card details
  useEffect(() => {
    const fetchCardDetails = async () => {
      try {
        setIsLoadingCard(true);
        if (!agencyStatus || isLoadingAgency) return;

        const { data, error } = await supabase.functions.invoke(
          "get-payment-details",
          { body: { agency_id: agencyStatus.id } }
        );

        if (error) {
          console.error("Error fetching payment details:", error);
          if (!error.message?.includes("No payment method found")) {
            toast.error("Could not load payment details");
          }
          setCardDetails(null);
          setIsLoadingCard(false);
          return;
        }

        if (data?.paymentMethod) {
          setCardDetails(data.paymentMethod);
        } else {
          setCardDetails(null);
        }
      } catch (error: any) {
        console.error("Exception fetching payment details:", error);
        setCardDetails(null);
      } finally {
        setIsLoadingCard(false);
      }
    };
    fetchCardDetails();
  }, [agencyStatus, isLoadingAgency]);

  // Fetch billing contact
  useEffect(() => {
    const fetchContactInfo = async () => {
      setIsLoadingContact(true);
      try {
        if (!agencyStatus || isLoadingAgency) return;

        const { data, error } = await supabase
          .from("agency_users")
          .select("contact_name, contact_email, phone_number")
          .eq("email", agencyStatus.email)
          .single();

        if (error) {
          console.error("Error fetching contact information:", error);
          return;
        }

        if (data) {
          setContactInfo({
            name: data.contact_name || "",
            email: data.contact_email || "",
            phone: data.phone_number || "",
          });
        }
      } catch (error) {
        console.error("Error in fetchContactInfo:", error);
      } finally {
        setIsLoadingContact(false);
      }
    };
    fetchContactInfo();
  }, [agencyStatus, isLoadingAgency]);

  // Fetch invoice history
  useEffect(() => {
    const fetchTransactions = async () => {
      setIsLoadingTransactions(true);
      try {
        const { data, error } = await supabase.functions.invoke("get-transaction-history");
        if (error) {
          console.error("Error fetching transaction history:", error);
          return;
        }
        setTransactions(data?.transactions ?? []);
      } catch (err) {
        console.error("Error in fetchTransactions:", err);
      } finally {
        setIsLoadingTransactions(false);
      }
    };
    fetchTransactions();
  }, []);

  const money = (amount: number, currency?: string | null) =>
    `${(currency ?? "USD").toUpperCase() === "USD" ? "$" : (currency ?? "").toUpperCase()}${amount.toFixed(2)}`;

  const renderStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-green-100 text-green-800 hover:bg-green-100">Paid</Badge>;
      case "open":
        return <Badge className="bg-yellow-100 text-yellow-800 hover:bg-yellow-100">Pending</Badge>;
      case "uncollectible":
        return <Badge className="bg-red-100 text-red-800 hover:bg-red-100">Failed</Badge>;
      default:
        return (
          <Badge className="bg-gray-100 text-gray-800 hover:bg-gray-100">
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Badge>
        );
    }
  };

  const typeBadge = (t: "invoice" | "payment") => (
    <Badge className={t === "invoice" ? "bg-blue-100 text-blue-800" : "bg-gray-100 text-gray-800"}>
      {t === "invoice" ? "Invoice" : "Payment"}
    </Badge>
  );

  const handleUpdatePaymentMethod = async () => {
    try {
      const { data, error } = await supabase.functions.invoke("customer-portal", {
        body: { returnTo: window.location.href },
      });
      if (error) {
        console.error(error);
        toast.error("Could not open Stripe billing portal");
        return;
      }
      if (data?.url) {
        window.location.href = data.url;
      } else {
        toast.error("Portal URL not available");
      }
    } catch (e: any) {
      console.error(e);
      toast.error("Failed to open Stripe billing portal");
    }
  };

  // Show loading while checking authentication
  if (isCheckingAuth) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header toggleSidebar={toggleSidebar} isLoggedIn={true} sidebarOpen={sidebarOpen} />
      <Sidebar isOpen={sidebarOpen} toggle={toggleSidebar} />

      <MainContent sidebarOpen={sidebarOpen}>
        <div className="mb-6">
          <h1 className="text-3xl font-medium text-gray-900">Billing & Usage</h1>
          <p className="text-gray-600 mt-2">
            View your usage, estimated charges, and manage payment methods
          </p>
        </div>

        <div className="flex justify-end mb-4">
          <PageHelpButton
            pageTitle={billingPageHelp.title}
            pageDescription={billingPageHelp.description}
            sections={billingPageHelp.sections.map((s, i) => ({
              ...s,
              icon: i === 0 ? <FileText className="h-4 w-4 text-blue-600" /> : 
                    i === 1 ? <CreditCard className="h-4 w-4 text-blue-600" /> : 
                    <Receipt className="h-4 w-4 text-blue-600" />
            }))}
          />
        </div>

        <Tabs defaultValue="usage" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 md:w-[600px]">
            <TabsTrigger value="usage">Usage & Charges</TabsTrigger>
            <TabsTrigger value="pricing">Pricing</TabsTrigger>
            <TabsTrigger value="calculator">Calculator</TabsTrigger>
            <TabsTrigger value="history">Billing History</TabsTrigger>
          </TabsList>

          {/* Usage & Charges Tab */}
          <TabsContent value="usage" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <BillingOverview 
                  currentListings={currentListings}
                  isLoading={isLoadingListings || isLoadingSubInfo}
                  subscriptionStatus={subInfo?.status}
                  isSubscriptionActive={subInfo?.monthly_subscription_active || false}
                />
              </div>

              {/* Right Column: Payment & Contact */}
              <div className="space-y-6">
                <Card className="border-gray-200 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">Payment Method</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center space-x-4">
                      <div className="h-12 w-12 bg-gray-100 rounded-lg flex items-center justify-center">
                        <CreditCard className="h-6 w-6 text-gray-600" />
                      </div>
                      <div>
                        {isLoadingCard ? (
                          <div className="flex items-center space-x-2">
                            <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
                            <span className="text-sm text-gray-500">Loading card...</span>
                          </div>
                        ) : cardDetails ? (
                          <>
                            <p className="font-medium text-gray-900">
                              {(cardDetails.brand ?? "Card").toUpperCase()} •••• {cardDetails.last4 || "****"}
                            </p>
                            <p className="text-sm text-gray-500">
                              Expires {String(cardDetails.expMonth ?? "MM").toString().padStart(2, "0")}/
                              {cardDetails.expYear ?? "YYYY"}
                            </p>
                          </>
                        ) : (
                          <>
                            <p className="font-medium text-gray-900">No payment method</p>
                            <p className="text-sm text-gray-500">Add a payment method</p>
                          </>
                        )}
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter className="border-t border-gray-200 pt-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="w-full text-blue-600"
                      onClick={handleUpdatePaymentMethod}
                    >
                      Update Payment Method
                    </Button>
                  </CardFooter>
                </Card>

                <Card className="border-gray-200 shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">Billing Contact</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {isLoadingContact ? (
                      <div className="flex items-center space-x-2">
                        <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
                        <p className="text-sm text-gray-500">Loading contact...</p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <p className="font-medium text-gray-900">{contactInfo.name}</p>
                        <p className="text-gray-600">{contactInfo.email}</p>
                        <p className="text-gray-600">{contactInfo.phone || "No phone number"}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Pricing Tab */}
          <TabsContent value="pricing" className="space-y-6">
            <PricingSlabsTable currentListings={currentListings} />
          </TabsContent>

          {/* Calculator Tab */}
          <TabsContent value="calculator" className="space-y-6">
            <BillingCalculator />
          </TabsContent>

          {/* Billing History Tab */}
          <TabsContent value="history">
            <Card className="border-gray-200 shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl">Billing History</CardTitle>
                  <Button variant="outline" size="sm" className="h-8 gap-1">
                    <Download className="h-4 w-4" />
                    Export All
                  </Button>
                </div>
                <CardDescription>
                  Invoices and payment receipts
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingTransactions ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-gray-500 mr-2" />
                    <p className="text-gray-500">Loading billing history...</p>
                  </div>
                ) : transactions.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Reference</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transactions.map((tx) => (
                        <TableRow key={tx.id}>
                          <TableCell className="font-medium">
                            {tx.number || tx.id.slice(0, 10)}
                          </TableCell>
                          <TableCell>{typeBadge(tx.type)}</TableCell>
                          <TableCell>{new Date(tx.date).toLocaleDateString()}</TableCell>
                          <TableCell>{money(tx.amount, tx.currency)}</TableCell>
                          <TableCell>{renderStatusBadge(tx.status)}</TableCell>
                          <TableCell className="text-right">
                            {tx.url ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8"
                                onClick={() => window.open(tx.url!, "_blank")}
                              >
                                <Receipt className="h-4 w-4 mr-2" />
                                View
                              </Button>
                            ) : tx.pdf ? (
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-8"
                                onClick={() => window.open(tx.pdf!, "_blank")}
                              >
                                <Download className="h-4 w-4 mr-2" />
                                PDF
                              </Button>
                            ) : (
                              <Button variant="ghost" size="sm" className="h-8" disabled>
                                <Receipt className="h-4 w-4 mr-2" />
                                N/A
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-4">
                      <Receipt className="h-6 w-6 text-gray-500" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No billing records yet</h3>
                    <p className="text-gray-500 max-w-md mx-auto">
                      Your invoices and payment receipts will appear here after your first charge.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </MainContent>
    </div>
  );
};

export default BillingPage;
