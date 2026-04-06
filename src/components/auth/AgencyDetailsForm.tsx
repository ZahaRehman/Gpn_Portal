import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronRight, Info } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { CountryAutocomplete } from "@/components/ui/country-autocomplete";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Country } from "@/components/ui/country-list";

interface AgencyDetailsFormProps {
  onNext: () => void;
  onBack: () => void;
  email: string;
}

export const AgencyDetailsForm = ({ onNext, onBack, email }: AgencyDetailsFormProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    agencyName: "",
    agencyAddress: "",
    agencyWebsite: "",
    phoneNumber: "",
    secondaryEmail: "",
    propertyVolume: "",
    contactName: "",
    defaultCurrency: "",
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>({});
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [selectedCountries, setSelectedCountries] = useState<Country[]>([]);

  useEffect(() => {
    const checkAuth = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const isAuthUser = !!session;
      setIsAuthenticated(isAuthUser);

      if (session?.user) {
        setUserId(session.user.id);

        // Try to fetch existing user data to pre-fill the form
        try {
          const { data, error } = await supabase
            .from("agency_users")
            .select(
              "name, full_address, website, phone_number, contact_name, contact_email, estimated_property_volume, country, default_currency",
            )
            .eq("id", session.user.id)
            .maybeSingle();

          if (!error && data) {
            setFormData({
              agencyName: data.name || "",
              agencyAddress: data.full_address || "",
              agencyWebsite: data.website || "",
              phoneNumber: data.phone_number || "",
              secondaryEmail: data.contact_email || "",
              propertyVolume: data.estimated_property_volume || "",
              contactName: data.contact_name || "",
              defaultCurrency: data.default_currency || "",
            });

            // If countries data exists, parse it and set the selected countries
            if (data.country) {
              const countryNames = data.country.split(",");
              // Find the country objects that match the names
              import("@/components/ui/country-list").then((module) => {
                const countries = module.countries;
                const matchedCountries = countries.filter((country) => countryNames.includes(country.name));
                if (matchedCountries.length > 0) {
                  setSelectedCountries(matchedCountries);
                }
              });
            }
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      } else {
        console.log("No session found, will need to authenticate user before saving agency details");
      }
    };

    checkAuth();
  }, [email]);

  const propertyVolumeOptions = [
    { value: "up_to_50", label: "Up to 50 properties" },
    { value: "51_to_200", label: "51 to 200 properties" },
    { value: "201_to_1000", label: "201 to 1,000 properties" },
    { value: "1001_to_5000", label: "1,001 to 5,000 properties" },
    { value: "5001_to_15000", label: "5,001 to 15,000 properties" },
    { value: "above_15000", label: "Above 15,000 properties" },
  ];

  const isValidUrl = (url: string): boolean => {
    try {
      const urlPattern = /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/i;
      return urlPattern.test(url);
    } catch {
      return false;
    }
  };

  const isValidPhoneNumber = (phone: string): boolean => {
    // Allow only numbers, +, -, spaces, and parentheses
    const phonePattern = /^[\d\s\+\-\(\)]+$/;
    return phonePattern.test(phone);
  };

  const validateForm = () => {
    if (!formData.agencyName) {
      toast.error("Agency Name is required");
      return false;
    }
    if (!formData.contactName) {
      toast.error("Contact Name is required");
      return false;
    }
    if (!formData.propertyVolume) {
      toast.error("Estimated Property Volume is required");
      return false;
    }
    if (selectedCountries.length === 0) {
      toast.error("Please select at least one country");
      return false;
    }
    if (!formData.agencyAddress) {
      toast.error("Agency Address is required");
      return false;
    }
    if (!formData.agencyWebsite) {
      toast.error("Agency Website is required");
      return false;
    }
    if (!isValidUrl(formData.agencyWebsite)) {
      toast.error("Please enter a valid website URL (e.g., https://www.example.com)");
      return false;
    }
    if (!formData.phoneNumber) {
      toast.error("Phone Number is required");
      return false;
    }
    if (!isValidPhoneNumber(formData.phoneNumber)) {
      toast.error("Phone Number can only contain numbers, +, -, spaces, and parentheses");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!validateForm()) {
      setIsSubmitting(false);
      return;
    }

    try {
      // Re-check authentication to ensure user is still logged in
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        if (email) {
          const storedPassword = localStorage.getItem("tempPassword");

          if (storedPassword) {
            const { data, error: signInError } = await supabase.auth.signInWithPassword({
              email,
              password: storedPassword,
            });

            if (signInError) {
              throw new Error("Authentication failed: " + signInError.message);
            }

            // Update userId after successful sign-in
            if (data.user) {
              setUserId(data.user.id);
            } else {
              throw new Error("Sign in succeeded but no user ID was returned.");
            }
          } else {
            throw new Error("No stored credentials found. Please verify your email and sign in first.");
          }
        } else {
          throw new Error("Email information missing. Please start the signup process again.");
        }
      }

      // Re-fetch the session to ensure we have the latest user data
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        throw new Error("No authenticated user found");
      }

      const countryNames = selectedCountries.map((country) => country.name);
      const countriesString = countryNames.join(",");

      // Store selected property volume (humanized label) in local storage for use in payment form
      const selectedPropertyVolumeOption = propertyVolumeOptions.find(
        (option) => option.value === formData.propertyVolume,
      );
      if (selectedPropertyVolumeOption) {
        localStorage.setItem("selectedPropertyVolume", selectedPropertyVolumeOption.label);
      }

      // Check if a record already exists for this user
      const { data: existingRecord, error: checkError } = await supabase
        .from("agency_users")
        .select("id")
        .eq("email", user.email)
        .maybeSingle();

      let saveError;

      if (!existingRecord) {
        // Create new record with user.id as the id field
        // This ensures RLS policy compliance
        const { error } = await supabase.from("agency_users").insert({
          id: user.id, // Explicitly set the ID to the authenticated user's ID
          name: formData.agencyName,
          country: countriesString,
          website: formData.agencyWebsite,
          contact_email: formData.secondaryEmail,
          full_address: formData.agencyAddress,
          phone_number: formData.phoneNumber,
          estimated_property_volume: formData.propertyVolume,
          contact_name: formData.contactName,
          email: email || user.email,
          default_currency: formData.defaultCurrency || null,
        });

        saveError = error;
      } else {
        // Update existing record, ensuring it's the current user's record
        const { error } = await supabase
          .from("agency_users")
          .update({
            name: formData.agencyName,
            country: countriesString,
            website: formData.agencyWebsite,
            contact_email: formData.secondaryEmail,
            full_address: formData.agencyAddress,
            phone_number: formData.phoneNumber,
            estimated_property_volume: formData.propertyVolume,
            contact_name: formData.contactName,
            default_currency: formData.defaultCurrency || null,
          })
          .eq("email", user.email); // Ensure we're only updating the current user's record

        saveError = error;
      }

      if (saveError) {
        console.error("Save error:", saveError);
        throw saveError;
      }

      toast.success("Agency details saved successfully!");
      onNext();
    } catch (error: any) {
      console.error("Error saving agency details:", error);
      toast.error("Failed to save agency details: " + error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const validateField = (name: string, value: string): string => {
    switch (name) {
      case "agencyWebsite":
        if (value && !isValidUrl(value)) {
          return "Please enter a valid URL (e.g., https://www.example.com)";
        }
        break;
      case "phoneNumber":
        if (value && !isValidPhoneNumber(value)) {
          return "Only numbers, +, -, spaces, and parentheses allowed";
        }
        break;
      case "secondaryEmail":
        if (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          return "Please enter a valid email address";
        }
        break;
    }
    return "";
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // For phone number, only allow valid phone characters
    if (name === "phoneNumber") {
      const sanitizedValue = value.replace(/[^\d\s\+\-\(\)]/g, "");
      setFormData((prev) => ({
        ...prev,
        [name]: sanitizedValue,
      }));

      // Validate on change if field was already touched
      if (touchedFields[name]) {
        const error = validateField(name, sanitizedValue);
        setFieldErrors((prev) => ({ ...prev, [name]: error }));
      }
      return;
    }

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Validate on change if field was already touched
    if (touchedFields[name]) {
      const error = validateField(name, value);
      setFieldErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setTouchedFields((prev) => ({ ...prev, [name]: true }));
    const error = validateField(name, value);
    setFieldErrors((prev) => ({ ...prev, [name]: error }));
  };

  const handlePropertyVolumeChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      propertyVolume: value,
    }));
  };

  const handleCurrencyChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      defaultCurrency: value,
    }));
  };

  const currencyOptions = [
    { value: "USD", label: "USD - US Dollar" },
    { value: "EUR", label: "EUR - Euro" },
    { value: "GBP", label: "GBP - British Pound" },
    { value: "CHF", label: "CHF - Swiss Franc" },
    { value: "JPY", label: "JPY - Japanese Yen" },
    { value: "CNY", label: "CNY - Chinese Yuan" },
    { value: "HKD", label: "HKD - Hong Kong Dollar" },
    { value: "AUD", label: "AUD - Australian Dollar" },
    { value: "NZD", label: "NZD - New Zealand Dollar" },
    { value: "VUV", label: "VUV - Vanuatu Vatu" },
    { value: "FJD", label: "FJD - Fiji Dollar" },
    { value: "PGK", label: "PGK - Papua New Guinean Kina" },
    { value: "SBD", label: "SBD - Solomon Islands Dollar" },
    { value: "WST", label: "WST - Samoan Tala" },
    { value: "TOP", label: "TOP - Tongan Paʻanga" },
    { value: "XPF", label: "XPF - CFP Franc" },
    { value: "AED", label: "AED - UAE Dirham" },
    { value: "SAR", label: "SAR - Saudi Riyal" },
    { value: "QAR", label: "QAR - Qatari Riyal" },
    { value: "KWD", label: "KWD - Kuwaiti Dinar" },
    { value: "BHD", label: "BHD - Bahraini Dinar" },
    { value: "OMR", label: "OMR - Omani Rial" },
    { value: "ILS", label: "ILS - Israeli Shekel" },
    { value: "JOD", label: "JOD - Jordanian Dinar" },
    { value: "EGP", label: "EGP - Egyptian Pound" },
    { value: "BRL", label: "BRL - Brazilian Real" },
    { value: "ARS", label: "ARS - Argentine Peso" },
    { value: "CLP", label: "CLP - Chilean Peso" },
    { value: "COP", label: "COP - Colombian Peso" },
    { value: "PEN", label: "PEN - Peruvian Sol" },
    { value: "UYU", label: "UYU - Uruguayan Peso" },
    { value: "PYG", label: "PYG - Paraguayan Guarani" },
    { value: "BOB", label: "BOB - Bolivian Boliviano" },
    { value: "CRC", label: "CRC - Costa Rican Colón" },
    { value: "DOP", label: "DOP - Dominican Peso" },
    { value: "GTQ", label: "GTQ - Guatemalan Quetzal" },
    { value: "HNL", label: "HNL - Honduran Lempira" },
    { value: "NIO", label: "NIO - Nicaraguan Córdoba" },
    { value: "PAB", label: "PAB - Panamanian Balboa" },
    { value: "MXN", label: "MXN - Mexican Peso" },
    { value: "SGD", label: "SGD - Singapore Dollar" },
    { value: "MYR", label: "MYR - Malaysian Ringgit" },
    { value: "BND", label: "BND - Brunei Dollar" },
    { value: "LAK", label: "LAK - Lao Kip" },
    { value: "VND", label: "VND - Vietnamese Dong" },
    { value: "ZAR", label: "ZAR - South African Rand" },
    { value: "KES", label: "KES - Kenyan Shilling" },
    { value: "GHS", label: "GHS - Ghanaian Cedi" },
    { value: "NGN", label: "NGN - Nigerian Naira" },
    { value: "MAD", label: "MAD - Moroccan Dirham" },
    { value: "CAD", label: "CAD - Canadian Dollar" },
    { value: "SEK", label: "SEK - Swedish Krona" },
    { value: "NOK", label: "NOK - Norwegian Krone" },
    { value: "DKK", label: "DKK - Danish Krone" },
  ];

  const handleCountriesChange = (countries: Country[]) => {
    if (Array.isArray(countries)) {
      setSelectedCountries(countries);
      console.log("Countries changed:", countries);
    } else {
      console.error("Expected countries to be an array, got:", typeof countries);
      setSelectedCountries([]);
    }
  };

  return (
    <Card className="border-rea-snowgun-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-rea-snowgun-800">Agency Profile</CardTitle>
        <CardDescription>Please provide details about your real estate agency.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="agencyName" className="flex items-center gap-1">
              Agency Name
              <span className="text-rea-red">*</span>
            </Label>
            <Input
              id="agencyName"
              name="agencyName"
              placeholder="Your Real Estate Agency Name"
              required
              className="bg-white border-rea-snowgun-200"
              value={formData.agencyName}
              onChange={handleInputChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactName" className="flex items-center gap-1">
              Contact Name
              <span className="text-rea-red">*</span>
            </Label>
            <Input
              id="contactName"
              name="contactName"
              placeholder="Your Full Name"
              required
              className="bg-white border-rea-snowgun-200"
              value={formData.contactName}
              onChange={handleInputChange}
            />
            <p className="text-xs text-rea-snowgun-500">Your name as the primary contact person</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="secondaryEmail">Secondary Email</Label>
            <Input
              id="secondaryEmail"
              name="secondaryEmail"
              placeholder="contact@youragency.com"
              className={`bg-white border-rea-snowgun-200 ${fieldErrors.secondaryEmail ? "border-destructive" : ""}`}
              value={formData.secondaryEmail}
              onChange={handleInputChange}
              onBlur={handleBlur}
            />
            {fieldErrors.secondaryEmail ? (
              <p className="text-xs text-destructive">{fieldErrors.secondaryEmail}</p>
            ) : (
              <p className="text-xs text-rea-snowgun-500">
                Add a secondary email to help secure your account and ensure you never miss important updates
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-1">
              Estimated Property Volume
              <span className="text-rea-red">*</span>
            </Label>
            <Select value={formData.propertyVolume} onValueChange={handlePropertyVolumeChange} required>
              <SelectTrigger>
                <SelectValue placeholder="Select property volume" />
              </SelectTrigger>
              <SelectContent>
                {propertyVolumeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-1">
              Countries
              <span className="text-rea-red">*</span>
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-rea-snowgun-400 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="text-sm">
                      Some countries are not available due to GPN platform restrictions (USA, Australia, New Zealand,
                      India, Thailand, Indonesia, Cambodia, Philippines) or international sanctions.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <CountryAutocomplete
              selectedCountries={selectedCountries}
              onChange={handleCountriesChange}
              placeholder="Select countries"
              required
            />
            <p className="text-xs text-rea-snowgun-500">Select all countries where your agency operates.</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="agencyAddress" className="flex items-center gap-1">
              Agency Address
              <span className="text-rea-red">*</span>
            </Label>
            <Input
              id="agencyAddress"
              name="agencyAddress"
              placeholder="Full street address"
              required
              className="bg-white border-rea-snowgun-200"
              value={formData.agencyAddress}
              onChange={handleInputChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="agencyWebsite" className="flex items-center gap-1">
              Agency Website
              <span className="text-rea-red">*</span>
            </Label>
            <Input
              id="agencyWebsite"
              name="agencyWebsite"
              placeholder="https://www.youragency.com"
              required
              className={`bg-white border-rea-snowgun-200 ${fieldErrors.agencyWebsite ? "border-destructive" : ""}`}
              value={formData.agencyWebsite}
              onChange={handleInputChange}
              onBlur={handleBlur}
            />
            {fieldErrors.agencyWebsite && <p className="text-xs text-destructive">{fieldErrors.agencyWebsite}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phoneNumber" className="flex items-center gap-1">
              Phone Number
              <span className="text-rea-red">*</span>
            </Label>
            <Input
              id="phoneNumber"
              name="phoneNumber"
              placeholder="+1 (555) 123-4567"
              required
              className={`bg-white border-rea-snowgun-200 ${fieldErrors.phoneNumber ? "border-destructive" : ""}`}
              value={formData.phoneNumber}
              onChange={handleInputChange}
              onBlur={handleBlur}
            />
            {fieldErrors.phoneNumber && <p className="text-xs text-destructive">{fieldErrors.phoneNumber}</p>}
          </div>

          <div className="space-y-2">
            <Label className="flex items-center gap-1">
              Default Currency
            <TooltipProvider delayDuration={0}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Info className="h-4 w-4 text-rea-snowgun-400 cursor-help" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-xs">
                    <p className="text-sm">
                      Defaults to the selected currency. Left blank if multiple countries are listed.
                    </p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </Label>
            <Select value={formData.defaultCurrency} onValueChange={handleCurrencyChange}>
              <SelectTrigger>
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
            <p className="text-xs text-rea-snowgun-500">Optional: Set a default currency for your listings</p>
          </div>
        </form>
      </CardContent>
      <CardFooter className="flex justify-between pt-4 border-t border-rea-snowgun-100">
        <Button variant="outline" onClick={onBack} className="border-rea-snowgun-200">
          Back
        </Button>
        <Button onClick={handleSubmit} className="bg-rea-red hover:bg-rea-red/90 text-white" disabled={isSubmitting}>
          {isSubmitting ? (
            "Saving..."
          ) : (
            <>
              Next Step
              <ChevronRight className="ml-1 h-4 w-4" />
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
};
