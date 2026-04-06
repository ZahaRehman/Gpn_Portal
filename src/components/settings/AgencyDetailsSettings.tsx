import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Info } from "lucide-react";
export const AgencyDetailsSettings = () => {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState({
    agencyName: "",
    agencyAddress: "",
    agencyWebsite: "",
    phoneNumber: "",
    defaultCurrency: "",
  });
  const [userId, setUserId] = useState<string | null>(null);

  const currencyOptions = [
    // Major Currencies
    { value: "USD", label: "USD - US Dollar" },
    { value: "EUR", label: "EUR - Euro" },
    { value: "GBP", label: "GBP - British Pound" },
    { value: "AUD", label: "AUD - Australian Dollar" },
    { value: "CAD", label: "CAD - Canadian Dollar" },
    { value: "CHF", label: "CHF - Swiss Franc" },
    { value: "JPY", label: "JPY - Japanese Yen" },
    { value: "CNY", label: "CNY - Chinese Yuan" },
    // Middle East (Rich Countries)
    { value: "AED", label: "AED - UAE Dirham (Dubai)" },
    { value: "SAR", label: "SAR - Saudi Riyal" },
    { value: "QAR", label: "QAR - Qatari Riyal" },
    { value: "KWD", label: "KWD - Kuwaiti Dinar" },
    { value: "BHD", label: "BHD - Bahraini Dinar" },
    { value: "OMR", label: "OMR - Omani Rial" },
    { value: "JOD", label: "JOD - Jordanian Dinar" },
    { value: "ILS", label: "ILS - Israeli Shekel" },
    // Southeast Asia
    { value: "SGD", label: "SGD - Singapore Dollar" },
    { value: "MYR", label: "MYR - Malaysian Ringgit" },
    { value: "THB", label: "THB - Thai Baht" },
    { value: "IDR", label: "IDR - Indonesian Rupiah" },
    { value: "PHP", label: "PHP - Philippine Peso" },
    { value: "VND", label: "VND - Vietnamese Dong" },
    { value: "MMK", label: "MMK - Myanmar Kyat" },
    { value: "KHR", label: "KHR - Cambodian Riel" },
    { value: "LAK", label: "LAK - Lao Kip" },
    { value: "BND", label: "BND - Brunei Dollar" },
    // Pacific Islands
    { value: "FJD", label: "FJD - Fiji Dollar" },
    { value: "PGK", label: "PGK - Papua New Guinea Kina" },
    { value: "VUV", label: "VUV - Vanuatu Vatu" },
    { value: "SBD", label: "SBD - Solomon Islands Dollar" },
    { value: "WST", label: "WST - Samoan Tala" },
    { value: "TOP", label: "TOP - Tongan Pa'anga" },
    { value: "XPF", label: "XPF - CFP Franc (French Pacific)" },
    { value: "NZD", label: "NZD - New Zealand Dollar" },
    // South/Central America
    { value: "MXN", label: "MXN - Mexican Peso" },
    { value: "BRL", label: "BRL - Brazilian Real" },
    { value: "ARS", label: "ARS - Argentine Peso" },
    { value: "CLP", label: "CLP - Chilean Peso" },
    { value: "COP", label: "COP - Colombian Peso" },
    { value: "PEN", label: "PEN - Peruvian Sol" },
    { value: "UYU", label: "UYU - Uruguayan Peso" },
    { value: "PYG", label: "PYG - Paraguayan Guarani" },
    { value: "BOB", label: "BOB - Bolivian Boliviano" },
    { value: "VES", label: "VES - Venezuelan Bolívar" },
    { value: "CRC", label: "CRC - Costa Rican Colón" },
    { value: "PAB", label: "PAB - Panamanian Balboa" },
    { value: "GTQ", label: "GTQ - Guatemalan Quetzal" },
    { value: "HNL", label: "HNL - Honduran Lempira" },
    { value: "NIO", label: "NIO - Nicaraguan Córdoba" },
    { value: "DOP", label: "DOP - Dominican Peso" },
    { value: "JMD", label: "JMD - Jamaican Dollar" },
    { value: "TTD", label: "TTD - Trinidad Dollar" },
    { value: "BBD", label: "BBD - Barbadian Dollar" },
    { value: "BSD", label: "BSD - Bahamian Dollar" },
    { value: "BZD", label: "BZD - Belize Dollar" },
    { value: "SVC", label: "SVC - Salvadoran Colón" },
    // Asia
    { value: "HKD", label: "HKD - Hong Kong Dollar" },
    { value: "TWD", label: "TWD - New Taiwan Dollar" },
    { value: "KRW", label: "KRW - South Korean Won" },
    { value: "INR", label: "INR - Indian Rupee" },
    { value: "PKR", label: "PKR - Pakistani Rupee" },
    { value: "BDT", label: "BDT - Bangladeshi Taka" },
    { value: "LKR", label: "LKR - Sri Lankan Rupee" },
    { value: "NPR", label: "NPR - Nepalese Rupee" },
    { value: "MVR", label: "MVR - Maldivian Rufiyaa" },
    // Europe
    { value: "TRY", label: "TRY - Turkish Lira" },
    { value: "RUB", label: "RUB - Russian Ruble" },
    { value: "PLN", label: "PLN - Polish Zloty" },
    { value: "CZK", label: "CZK - Czech Koruna" },
    { value: "SEK", label: "SEK - Swedish Krona" },
    { value: "NOK", label: "NOK - Norwegian Krone" },
    { value: "DKK", label: "DKK - Danish Krone" },
    { value: "HUF", label: "HUF - Hungarian Forint" },
    { value: "RON", label: "RON - Romanian Leu" },
    { value: "BGN", label: "BGN - Bulgarian Lev" },
    { value: "HRK", label: "HRK - Croatian Kuna" },
    { value: "UAH", label: "UAH - Ukrainian Hryvnia" },
    { value: "GEL", label: "GEL - Georgian Lari" },
    { value: "AMD", label: "AMD - Armenian Dram" },
    { value: "AZN", label: "AZN - Azerbaijani Manat" },
    { value: "KZT", label: "KZT - Kazakhstani Tenge" },
    { value: "UZS", label: "UZS - Uzbekistani Som" },
    // Africa
    { value: "ZAR", label: "ZAR - South African Rand" },
    { value: "EGP", label: "EGP - Egyptian Pound" },
    { value: "NGN", label: "NGN - Nigerian Naira" },
    { value: "KES", label: "KES - Kenyan Shilling" },
    { value: "GHS", label: "GHS - Ghanaian Cedi" },
    { value: "MAD", label: "MAD - Moroccan Dirham" },
    { value: "TND", label: "TND - Tunisian Dinar" },
    { value: "MUR", label: "MUR - Mauritian Rupee" },
    { value: "BWP", label: "BWP - Botswana Pula" },
    { value: "NAD", label: "NAD - Namibian Dollar" },
    { value: "TZS", label: "TZS - Tanzanian Shilling" },
    { value: "UGX", label: "UGX - Ugandan Shilling" },
    { value: "RWF", label: "RWF - Rwandan Franc" },
    { value: "XOF", label: "XOF - West African CFA Franc" },
    { value: "XAF", label: "XAF - Central African CFA Franc" },
  ];

  useEffect(() => {
    loadAgencyDetails();
  }, []);

  const loadAgencyDetails = async () => {
    try {
      // Get current authenticated user
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("Please sign in to view agency details");
        setIsLoading(false);
        return;
      }

      // Store user ID for later use
      setUserId(user.id);

      // Fetch agency details for the authenticated user
      const { data, error } = await supabase
        .from("agency_users")
        .select("name, full_address, website, phone_number, contact_name, default_currency")
        .eq("email", user.email)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setFormData({
          agencyName: data.name || "",
          agencyAddress: data.full_address || "",
          agencyWebsite: data.website || "",
          phoneNumber: data.phone_number || "",
          defaultCurrency: data.default_currency || "",
        });
      }
    } catch (error) {
      console.error("Error loading agency details:", error);
      toast.error("Failed to load agency details");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      // Verify user is still authenticated
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("No authenticated user found");
      }

      // Ensure we're only updating the current user's record
      const { error } = await supabase
        .from("agency_users")
        .update({
          name: formData.agencyName,
          full_address: formData.agencyAddress,
          website: formData.agencyWebsite,
          phone_number: formData.phoneNumber,
          default_currency: formData.defaultCurrency || null,
        })
        .eq("email", user.email);

      if (error) {
        console.error("Update error:", error);
        throw error;
      }

      toast.success("Agency details updated successfully!");
    } catch (error) {
      console.error("Error updating agency details:", error);
      toast.error("Failed to update agency details");
    } finally {
      setIsSaving(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCurrencyChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      defaultCurrency: value,
    }));
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <Card className="border-gray-200 shadow-sm">
      <CardHeader>
        <CardTitle>Agency Information</CardTitle>
        <CardDescription>Update your agency details</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="agencyName">Agency Name</Label>
            <Input
              id="agencyName"
              name="agencyName"
              value={formData.agencyName}
              onChange={handleInputChange}
              className="bg-white border-rea-snowgun-200"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="agencyAddress">Agency Address</Label>
            <Input
              id="agencyAddress"
              name="agencyAddress"
              value={formData.agencyAddress}
              onChange={handleInputChange}
              className="bg-white border-rea-snowgun-200"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="agencyWebsite">Website</Label>
            <Input
              id="agencyWebsite"
              name="agencyWebsite"
              value={formData.agencyWebsite}
              onChange={handleInputChange}
              className="bg-white border-rea-snowgun-200"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              name="phoneNumber"
              value={formData.phoneNumber}
              onChange={handleInputChange}
              className="bg-white border-rea-snowgun-200"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Label htmlFor="defaultCurrency">Default Currency</Label>
              <TooltipProvider delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-muted-foreground cursor-pointer hover:text-foreground transition-colors" />
                  </TooltipTrigger>
                  <TooltipContent side="right" className="max-w-xs">
                    <p className="text-sm">
                      The default currency will be used for all your property listings when no specific currency is provided.
                    </p>
                    <p className="text-sm mt-2 font-medium">
                      If you list properties in multiple countries with different currencies, leave this field blank.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
            <Select value={formData.defaultCurrency} onValueChange={handleCurrencyChange}>
              <SelectTrigger className="bg-white border-rea-snowgun-200">
                <SelectValue placeholder="Select currency (optional)" />
              </SelectTrigger>
              <SelectContent>
                {currencyOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">Default currency for your property listings. Leave blank if listing in multiple countries.</p>
          </div>
        </form>
      </CardContent>
      <CardFooter className="border-t border-gray-200 pt-6 flex justify-between">
        <Button variant="outline">Cancel</Button>
        <Button onClick={handleSubmit} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save Changes"}
        </Button>
      </CardFooter>
    </Card>
  );
};
