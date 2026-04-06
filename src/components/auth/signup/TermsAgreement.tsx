import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ChevronRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface TermsAgreementProps {
  onNext: () => void;
  onBack: () => void;
}

export const TermsAgreement = ({ onNext, onBack }: TermsAgreementProps) => {
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [marketingAccepted, setMarketingAccepted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Load saved checkbox states from localStorage on mount
  useEffect(() => {
    const savedTermsAccepted = localStorage.getItem("termsAgreementTermsAccepted");
    const savedMarketingAccepted = localStorage.getItem("termsAgreementMarketingAccepted");

    if (savedTermsAccepted === "true") {
      setTermsAccepted(true);
    }
    if (savedMarketingAccepted === "true") {
      setMarketingAccepted(true);
    }
  }, []);

  // Save termsAccepted to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("termsAgreementTermsAccepted", termsAccepted.toString());
  }, [termsAccepted]);

  // Save marketingAccepted to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem("termsAgreementMarketingAccepted", marketingAccepted.toString());
  }, [marketingAccepted]);

  const handleCompleteRegistration = async () => {
    if (!termsAccepted) return;

    setIsLoading(true);

    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session?.user?.email) {
        throw new Error("No authenticated user found");
      }

      // Update the is_terms_and_conditions_selected field to true
      const { error } = await supabase
        .from("agency_users")
        .update({
          is_terms_and_conditions_selected: true,
        })
        .eq("email", session.session.user.email);

      if (error) {
        throw error;
      }

      toast.success("Terms and conditions accepted successfully!");
      // Clear saved form states after successful completion
      localStorage.removeItem("signupFormEmail");
      localStorage.removeItem("signupFormPassword");
      localStorage.removeItem("termsAgreementTermsAccepted");
      localStorage.removeItem("termsAgreementMarketingAccepted");
      onNext();
    } catch (error) {
      console.error("Error updating terms and conditions:", error);
      toast.error("Failed to complete registration. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="border-rea-snowgun-200 shadow-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold text-rea-snowgun-800">Terms and Conditions</CardTitle>
        <CardDescription>
          Please read and agree to our terms and conditions to complete your application.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <div className="border rounded-lg p-4 h-64 overflow-y-auto bg-white border-rea-snowgun-200">
            <div className="prose prose-gray max-w-none">
              <h1 className="text-3xl font-bold text-rea-snowgun-800 mb-2">
                REA Group Global Property Network Publishing Portal — Terms & Conditions
              </h1>

              <p className="text-rea-snowgun-600 mb-2">
                <strong>Operated by Noobill Pty Ltd (ACN 626 844 273)</strong>
              </p>

              <p className="text-rea-snowgun-600 mb-6">
                <strong>Effective Date:</strong> 15 Dec 2025
              </p>

              <div className="space-y-6">
                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">1. Introduction</h3>
                  <p className="text-rea-snowgun-700 mb-3">
                    Welcome to the REA Group Global Property Network Publishing Portal ("Portal"), operated by Noobill
                    Pty Ltd ("Noobill", "we", "us", "our"). The Portal provides international real estate agencies and
                    agents ("you", "Agency", "User") with tools for uploading, improving, managing, and submitting
                    listings to the REA Group Global Property Network ("GPN").
                  </p>
                  <p className="text-rea-snowgun-700 mb-3">
                    Our goal is to support Agencies in achieving high-quality listing outcomes, and we strive to provide
                    helpful, reliable and continuously improving tools. All services are offered on a best-effort basis
                    and are not guaranteed.
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">By accessing or using the Portal, you agree to:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• These Terms & Conditions</li>
                    <li>
                      • REA Group Terms of Use:{" "}
                      <a href="https://about.realestate.com.au/terms-use/" className="text-rea-red hover:underline">
                        https://about.realestate.com.au/terms-use/
                      </a>
                    </li>
                    <li>
                      • REA Group Privacy Policy:{" "}
                      <a href="https://www.realestate.com.au/privacy-centre" className="text-rea-red hover:underline">
                        https://www.realestate.com.au/privacy-centre
                      </a>
                    </li>
                    <li>• Any rules, policies or guidelines published within the Portal</li>
                  </ul>
                  <p className="text-rea-snowgun-700">If you do not agree, you must not use the Portal.</p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">2. Relationship Between Parties</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    You are a customer of Noobill, which operates the Portal, processes listing data, supports account
                    administration, and manages billing.
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">
                    You are also a customer of REA Group for the purpose of GPN listing publication.
                  </p>
                  <p className="text-rea-snowgun-700">
                    No partnership, employment, or agency relationship is created between you and Noobill or between you
                    and REA.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">
                    3. Future Modules and Additional Services
                  </h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    Noobill may introduce additional services or modules over time, including but not limited to:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Advertising and promotional tools, including boosted listings</li>
                    <li>• Lead management tools or simple CRM features</li>
                    <li>• Listing editing, enhancement or transformation tools</li>
                    <li>• Analytics dashboards, insights and performance reporting</li>
                    <li>• Automation and workflow tools</li>
                    <li>• Additional ingestion, verification or content processing features</li>
                  </ul>
                  <p className="text-rea-snowgun-700">
                    These features may require additional fees and will be clearly communicated before activation. You
                    will not be charged for new features unless you explicitly opt-in or activate them. Nothing in these
                    Terms obligates Noobill to develop, release, maintain or continue offering any specific future
                    service.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">
                    4. Quality Commitment (Best-Effort Basis)
                  </h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    Noobill aims to support Agencies in achieving optimal listing results, maintaining listing quality,
                    and improving workflow efficiency. We will use reasonable efforts to ensure a positive experience.
                  </p>
                  <p className="text-rea-snowgun-700">
                    All efforts are on a best-effort basis and do not constitute guarantees, service level commitments,
                    or performance warranties.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">5. Eligibility and Verification</h3>
                  <p className="text-rea-snowgun-700 mb-2">To use the Portal, you must:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Be a legally registered real estate business</li>
                    <li>• Provide accurate, complete agency and contact details</li>
                    <li>• Upload required documentation, including ID and licensing evidence</li>
                    <li>• Comply with your local real estate advertising and licensing laws</li>
                  </ul>
                  <p className="text-rea-snowgun-700">
                    Noobill may refuse, suspend or terminate accounts that provide false information, fail verification,
                    or violate these Terms.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">
                    6. Account Registration and Security
                  </h3>
                  <ul className="space-y-2 text-rea-snowgun-700">
                    <li>• You are responsible for maintaining the confidentiality of your login details.</li>
                    <li>• Accounts are non-transferable.</li>
                    <li>• You must notify Noobill immediately of any suspected unauthorized use.</li>
                    <li>• Noobill may suspend or terminate access where misuse is detected.</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">
                    7. User Content and Listing Responsibilities
                  </h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    User Content includes XML files, manually created listings, URLs for data extraction, photos,
                    videos, documents and all metadata.
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">You represent and warrant that:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• You own or have rights to all content you upload</li>
                    <li>• All listing data is accurate, current and lawful</li>
                    <li>• Required fields, including unique listing ID and complete address, are provided</li>
                    <li>• You review and verify all listing content before publication</li>
                    <li>• You comply with REA Group's classification and publication rules</li>
                  </ul>
                  <p className="text-rea-snowgun-700 mb-2">
                    By uploading content, you grant Noobill the rights necessary to process, transform, standardise and
                    distribute your content to REA for publication to the GPN.
                  </p>
                  <p className="text-rea-snowgun-700">You retain ownership of User Content.</p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">8. AI-Assisted Processing</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    The Portal uses automated and AI-assisted tools to extract, transform and standardise listing
                    information. You acknowledge and agree that:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• AI outputs may contain inaccuracies</li>
                    <li>• You are solely responsible for reviewing and confirming all data before publication</li>
                    <li>• Noobill does not guarantee accuracy, completeness or performance of AI tools</li>
                    <li>• Noobill is not liable for any errors arising from AI processing or unreviewed AI output</li>
                  </ul>
                  <p className="text-rea-snowgun-700">
                    AI functionality is provided on an as-available, best-effort basis.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">9. Listing Publishing Rules</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    Only the most recent XML upload or feed submission for each day will be processed.
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">Listings may be rejected if:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Required fields are missing</li>
                    <li>• Address information is incomplete</li>
                    <li>• Duplicate or invalid listing IDs exist</li>
                    <li>• Images or data violate REA standards or legal requirements</li>
                  </ul>
                  <p className="text-rea-snowgun-700">
                    REA retains full discretion to reject, modify, remove or filter listings.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">
                    10. Fees, Billing and Refund Policy
                  </h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    Fees are published on the Portal website and may change with notice.
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">Payments are processed through Stripe or other providers.</p>
                  <p className="text-rea-snowgun-700 mb-3">
                    You are responsible for taxes, processing fees and currency conversion.
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">Refund Policy</h4>
                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Standard Refunds:</strong>
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>
                      • First-time subscribers: 14-day money-back guarantee from initial sign-up (excluding payment
                      processing fees)
                    </li>
                    <li>• Monthly subscriptions: No refunds, cancel anytime with effect at end of billing cycle</li>
                  </ul>

                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Technical Failure Refunds:</strong>
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">
                    If a listing cannot be published due to a verified system-level error of the Portal, Noobill may
                    issue a credit or refund at its discretion.
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• A failure is caused directly by a verified, system-level error of the Portal, and</li>
                    <li>• Noobill confirms that the listing could not be published due to Noobill's technical fault</li>
                  </ul>

                  <p className="text-rea-snowgun-700 mb-2">Refunds will not be issued for:</p>
                  <ul className="space-y-2 text-rea-snowgun-700">
                    <li>• Incorrect or incomplete XML</li>
                    <li>• AI processing errors not corrected by the User</li>
                    <li>• Listing rejections by REA</li>
                    <li>• Account misuse or policy violations</li>
                    <li>• User configuration errors or misunderstandings</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">
                    11. Account Deletion and Listing Removal
                  </h3>
                  <p className="text-rea-snowgun-700 mb-2">Upon your request to delete your account:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>
                      • Noobill will delete your user profile, agency details, XML files and listing content stored
                      within the Portal
                    </li>
                    <li>
                      • Noobill will initiate removal of all associated listings from the REA Global Property Network
                    </li>
                    <li>• Deleted data cannot be recovered</li>
                    <li>• Noobill may retain audit or compliance records as required by law</li>
                  </ul>
                  <p className="text-rea-snowgun-700">
                    Once deletion is completed, data export is no longer available.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">12. Privacy and Data Protection</h3>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">12.1 Privacy Policies</h4>
                  <p className="text-rea-snowgun-700 mb-2">You agree to:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>
                      • REA Group's Privacy Policy:{" "}
                      <a href="https://www.realestate.com.au/privacy-centre" className="text-rea-red hover:underline">
                        https://www.realestate.com.au/privacy-centre
                      </a>
                    </li>
                    <li>
                      • Noobill's Privacy Policy:{" "}
                      <a href="https://gpn.ayla.app/Privacy-Policy" className="text-rea-red hover:underline">
                        https://gpn.ayla.app/Privacy-Policy
                      </a>
                    </li>
                  </ul>
                  <p className="text-rea-snowgun-700 mb-3">
                    The Noobill Privacy Policy is incorporated into these Terms by reference and forms a binding part of
                    this agreement.
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">12.2 Data Processing Roles</h4>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Noobill acts as a data processor for User Content you upload</li>
                    <li>
                      • You are the data controller responsible for property listings and any personal data contained
                      therein
                    </li>
                    <li>• You warrant that you have lawful basis to process and upload all personal data</li>
                  </ul>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">12.3 Data Processing Agreement</h4>
                  <p className="text-rea-snowgun-700 mb-3">
                    For users subject to GDPR, UK GDPR, or similar data protection laws, a Data Processing Agreement
                    (DPA) is available upon request.
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">12.4 International Data Transfers</h4>
                  <p className="text-rea-snowgun-700 mb-3">
                    Your data may be processed in Australia, the United States, or other jurisdictions. By using the
                    Portal, you consent to such transfers.
                  </p>

                  <h4 className="text-md font-semibold text-rea-snowgun-800 mb-2">12.5 Data Export Requests</h4>
                  <p className="text-rea-snowgun-700 mb-2">Users may request data export prior to account deletion.</p>
                  <p className="text-rea-snowgun-700 mb-2">
                    Noobill will use reasonable efforts to assist but does not guarantee any specific timeframe or
                    completeness.
                  </p>
                  <p className="text-rea-snowgun-700">
                    Requests may be refused if they are unlawful, excessive or impractical.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">
                    13. Sanctioned Countries and Compliance
                  </h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    You may not use the Portal if you operate from, or submit payment from, a country or region subject
                    to comprehensive sanctions under:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Australian Department of Foreign Affairs and Trade (DFAT) sanctions</li>
                    <li>• United Nations Security Council sanctions</li>
                    <li>• US OFAC sanctions (if applicable)</li>
                  </ul>
                  <p className="text-rea-snowgun-700 mb-2">
                    Current sanctioned regions include (but are not limited to): North Korea, Iran, Syria, Crimea, and
                    other regions as determined by applicable law.
                  </p>
                  <p className="text-rea-snowgun-700">
                    Noobill may block or terminate accounts for compliance reasons.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">14. Prohibited Activities</h3>
                  <p className="text-rea-snowgun-700 mb-2">You must not:</p>
                  <ul className="space-y-2 text-rea-snowgun-700">
                    <li>• Upload false, misleading or unlawful listing information</li>
                    <li>• Circumvent listing fees or manipulate listing delivery</li>
                    <li>• Use bots, scraping tools or automated methods</li>
                    <li>• Reverse engineer or interfere with the Portal</li>
                    <li>• Upload harmful, infringing, illegal or non-real-estate content</li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">15. Intellectual Property</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    All Platform software, interfaces, databases, and materials are the property of Noobill Pty Ltd.
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">REA Materials remain the property of REA Group.</p>
                  <p className="text-rea-snowgun-700 mb-2">
                    No rights are granted except those expressly stated in these Terms.
                  </p>
                  <p className="text-rea-snowgun-700">You may not copy or create derivative works of the Portal.</p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">15A. Indemnification</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    You agree to indemnify, defend and hold harmless Noobill, REA Group, and their officers, employees
                    and agents from any claims, losses, damages, liabilities, costs and expenses (including legal fees)
                    arising from:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Your User Content, including any infringement of third-party rights</li>
                    <li>• Your breach of these Terms</li>
                    <li>• Your violation of any law or regulation</li>
                    <li>• Your fraudulent or unlawful conduct</li>
                  </ul>
                  <p className="text-rea-snowgun-700">This indemnification survives termination of these Terms.</p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">16. Limitation of Liability</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    Noobill aims to provide a stable, helpful, high-quality user experience, but the Portal and all
                    services are provided on an as-available and best-effort basis.
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">To the maximum extent permitted by law:</p>
                  <ul className="space-y-2 text-rea-snowgun-700">
                    <li>• Noobill is not liable for indirect, special, consequential or economic losses</li>
                    <li>• Noobill is not liable for listing performance, publication outcomes or AI inaccuracies</li>
                    <li>• Noobill is not liable for content errors, user mistakes or REA decisions</li>
                    <li>
                      • Noobill's total liability is limited to the total fees paid by you in the 12 months preceding
                      the claim
                    </li>
                  </ul>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">17. Force Majeure</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    Neither party is liable for delays or failures to perform (except payment obligations) caused by
                    events beyond reasonable control, including acts of God, natural disasters, war, terrorism,
                    pandemics, epidemics, civil unrest, governmental actions, labour disputes, utility or
                    telecommunications failures, or similar events.
                  </p>
                  <p className="text-rea-snowgun-700">
                    The affected party will use reasonable efforts to mitigate the impact and resume performance as soon
                    as practicable. If the event continues for more than 30 days, either party may terminate the
                    affected services with written notice.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">18. Termination</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    Noobill may suspend or terminate access immediately if you:
                  </p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Violate these Terms</li>
                    <li>• Upload fraudulent, unlawful or prohibited content</li>
                    <li>• Misuse the Portal</li>
                    <li>• Appear on a sanctions list</li>
                    <li>• Breach REA Terms or applicable laws</li>
                  </ul>
                  <p className="text-rea-snowgun-700">
                    Upon termination, listings will be removed and fees already paid will not be refunded.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">18A. Termination by User</h3>
                  <p className="text-rea-snowgun-700 mb-2">You may terminate your account at any time by:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Requesting account deletion through the Portal, or</li>
                    <li>
                      • Contacting{" "}
                      <a href="mailto:george@ayla-app.com" className="text-rea-red hover:underline">
                        george@ayla-app.com
                      </a>
                    </li>
                  </ul>
                  <p className="text-rea-snowgun-700 mb-2">Upon voluntary termination:</p>
                  <ul className="space-y-2 text-rea-snowgun-700 mb-3">
                    <li>• Access to the Portal ceases immediately</li>
                    <li>• All listings will be removed from the GPN within a reasonable timeframe</li>
                    <li>• No refunds will be issued for unused subscription periods</li>
                    <li>• You remain liable for any outstanding fees</li>
                  </ul>
                  <p className="text-rea-snowgun-700">
                    For paid subscriptions, termination takes effect at the end of the current billing period unless
                    otherwise agreed.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">19. Governing Law</h3>
                  <p className="text-rea-snowgun-700">
                    These Terms are governed by the laws of Victoria, Australia, and disputes will be resolved
                    exclusively in the courts of Victoria.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">20. Changes to Terms</h3>
                  <p className="text-rea-snowgun-700 mb-2">Noobill may update these Terms at any time.</p>
                  <p className="text-rea-snowgun-700">
                    Continued use of the Portal constitutes acceptance of updated Terms.
                  </p>
                </section>

                <section>
                  <h3 className="text-lg font-semibold text-rea-snowgun-800 mb-3">21. Contact</h3>
                  <p className="text-rea-snowgun-700 mb-2">
                    <strong>Noobill Pty Ltd</strong>
                  </p>
                  <p className="text-rea-snowgun-700 mb-2">
                    Email:{" "}
                    <a href="mailto:george@ayla-app.com" className="text-rea-red hover:underline">
                      george@ayla-app.com
                    </a>
                  </p>
                  <p className="text-rea-snowgun-700">Address: 6/17 Park Lane, South Yarra, VIC 3141, Australia</p>
                </section>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="terms"
              checked={termsAccepted}
              onCheckedChange={(checked) => setTermsAccepted(checked as boolean)}
              required
            />
            <Label htmlFor="terms" className="text-sm text-rea-snowgun-700">
              I agree to the{" "}
              <a
                href="/terms-conditions"
                target="_blank"
                rel="noopener noreferrer"
                className="text-rea-red hover:text-rea-red/80 underline"
              >
                Terms & Conditions
              </a>{" "}
              and{" "}
              <a
                href="/privacy-policy"
                target="_blank"
                rel="noopener noreferrer"
                className="text-rea-red hover:text-rea-red/80 underline"
              >
                Privacy Policy
              </a>
            </Label>
          </div>
        </div>
      </CardContent>
      <CardFooter className="flex justify-between pt-4 border-t border-rea-snowgun-100">
        <Button variant="outline" onClick={onBack} className="border-rea-snowgun-200" disabled={isLoading}>
          Back
        </Button>
        <Button
          onClick={handleCompleteRegistration}
          className="bg-rea-red hover:bg-rea-red/90 text-white"
          disabled={!termsAccepted || isLoading}
        >
          {isLoading ? "Completing..." : "Complete Registration"}
          {!isLoading && <ChevronRight className="ml-1 h-4 w-4" />}
        </Button>
      </CardFooter>
    </Card>
  );
};
