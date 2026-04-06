import React from "react";
import PageLayout from "@/components/layout/PageLayout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Mail, FileText, BookOpen, ExternalLink, Loader2 } from "lucide-react";
import { partnerPortals, pricingInfo, unavailableCountries, faqQuestions } from "@/data/faqData";
import { useRequireAuth } from "@/hooks/useRequireAuth";

const HelpPage = () => {
  const { isLoading } = useRequireAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen bg-rea-snowgun-50 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }
  return (
    <PageLayout 
      title="Help Center"
      description="Find resources and support for using the REA GPN Publishing Portal"
    >
      <Tabs defaultValue="faq" className="w-full">
        <TabsList className="mb-6 grid grid-cols-3 w-full max-w-md">
          <TabsTrigger value="faq">FAQ</TabsTrigger>
          <TabsTrigger value="contact">Contact Us</TabsTrigger>
        </TabsList>
        
        <TabsContent value="faq" className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-medium text-gray-900 mb-4">Frequently Asked Questions</h2>
          
          <Accordion type="single" collapsible className="w-full">
            <AccordionItem value="item-1">
              <AccordionTrigger className="text-left font-medium text-gray-800">
                {faqQuestions.whatIsGpn.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600">
                <p className="mb-2">Welcome to the Global Property Network (GPN)! We're excited to help you expand your international reach. GPN is currently made up of {partnerPortals.length} partner portals and growing. This direct partnership allows you to publish your properties across multiple major markets through a single integration:</p>
                <ul className="list-disc pl-6 space-y-1 mb-2">
                  {partnerPortals.map((portal) => (
                    <li key={portal.url}>
                      <a href={portal.url} target="_blank" rel="noopener noreferrer" className="text-rea-red hover:underline">{portal.name}</a> ({portal.description})
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-2">
              <AccordionTrigger className="text-left font-medium text-gray-800">
                {faqQuestions.potentialBuyers.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600">
                Our platform receives quality visitors actively looking for international properties across all {partnerPortals.length} partner sites (and growing). Each partner site is a market leader in their country, ensuring your properties get maximum exposure to serious buyers.
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-3">
              <AccordionTrigger className="text-left font-medium text-gray-800">
                {faqQuestions.howBuyersFind.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600">
                <ul className="list-disc pl-6 space-y-1">
                  <li>Strong SEO performance: GPN listings typically appear in the top 5 search results (often #1) when buyers search for international properties</li>
                  <li>Direct visibility on major property platforms</li>
                  <li>Your listings appear under the 'International' section of all partner sites</li>
                </ul>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-4">
              <AccordionTrigger className="text-left font-medium text-gray-800">
                {faqQuestions.buyerContact.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600">
                <p className="mb-2">You maintain direct relationships with all potential buyers. Your listings will include:</p>
                <ul className="list-disc pl-6 space-y-1">
                  <li>Your complete contact details</li>
                  <li>Direct phone number</li>
                  <li>Direct email contact</li>
                  <li>Online inquiry forms (sent straight to your inbox)</li>
                  <li>Links to your website</li>
                </ul>
                <p className="mt-2">There are no intermediaries - you receive all inquiries directly.</p>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-5">
              <AccordionTrigger className="text-left font-medium text-gray-800">
                {faqQuestions.costs.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600">
                <p className="mb-2">We offer simple, transparent pricing:</p>
                <ul className="list-disc pl-6 space-y-1 mb-2">
                  <li><strong>One-time setup fee:</strong> ${pricingInfo.setupFee} (charged once when your account is verified)</li>
                  <li><strong>Base monthly fee:</strong> ${pricingInfo.baseFee}/month (includes up to {pricingInfo.includedListings} listings)</li>
                  <li><strong>Additional listings:</strong> Progressive rates from ${pricingInfo.additionalRates.tier1.rate.toFixed(2)} to ${pricingInfo.additionalRates.tier4.rate.toFixed(2)} per listing per month (the more you list, the lower the per-listing cost)</li>
                  <li><strong>No charges</strong> for months with zero active listings</li>
                </ul>
                <div className="overflow-x-auto mt-4">
                  <table className="min-w-full border border-gray-200 text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="border border-gray-200 p-2 text-left">Listing Range</th>
                        <th className="border border-gray-200 p-2 text-left">Rate per Listing</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-gray-200 p-2">1-{pricingInfo.includedListings}</td>
                        <td className="border border-gray-200 p-2">Included in base fee</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border border-gray-200 p-2">{pricingInfo.additionalRates.tier1.range}</td>
                        <td className="border border-gray-200 p-2">${pricingInfo.additionalRates.tier1.rate.toFixed(2)}/listing</td>
                      </tr>
                      <tr>
                        <td className="border border-gray-200 p-2">{pricingInfo.additionalRates.tier2.range}</td>
                        <td className="border border-gray-200 p-2">${pricingInfo.additionalRates.tier2.rate.toFixed(2)}/listing</td>
                      </tr>
                      <tr className="bg-gray-50">
                        <td className="border border-gray-200 p-2">{pricingInfo.additionalRates.tier3.range}</td>
                        <td className="border border-gray-200 p-2">${pricingInfo.additionalRates.tier3.rate.toFixed(2)}/listing</td>
                      </tr>
                      <tr>
                        <td className="border border-gray-200 p-2">{pricingInfo.additionalRates.tier4.range}</td>
                        <td className="border border-gray-200 p-2">${pricingInfo.additionalRates.tier4.rate.toFixed(2)}/listing</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <p className="mt-3">For larger agencies with over 15,000 listings, please contact us directly to discuss a custom plan tailored to your needs.</p>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-6">
              <AccordionTrigger className="text-left font-medium text-gray-800">
                {faqQuestions.howToJoin.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600">
                <p className="mb-2">The sign-up process is straightforward with our online portal:</p>
                <ol className="list-decimal pl-6 space-y-1">
                  <li>Create your account (with email verification)</li>
                  <li>Complete your agency profile
                    <ul className="list-disc pl-6 mt-1">
                      <li>Agency details and contact information</li>
                      <li>Countries of operation</li>
                      <li>Estimated property volume</li>
                    </ul>
                  </li>
                  <li>Upload verification documents
                    <ul className="list-disc pl-6 mt-1">
                      <li>Responsible person's government ID</li>
                      <li>Real estate license or agency agreement</li>
                    </ul>
                  </li>
                  <li>Set up payment details</li>
                  <li>Review and accept terms & conditions</li>
                  <li>Your application will be reviewed, and properties can go live after approval</li>
                </ol>
              </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="item-7">
              <AccordionTrigger className="text-left font-medium text-gray-800">
                {faqQuestions.locationRestrictions.question}
              </AccordionTrigger>
              <AccordionContent className="text-gray-600">
                <p className="mb-2">Yes, we cannot accept properties located in the following countries and regions:</p>
                <p>{unavailableCountries.join(", ")}</p>
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </TabsContent>
        
        <TabsContent value="guides" className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-medium text-gray-900 mb-4">Quick Guides</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <h3 className="font-medium text-gray-800">Getting Started</h3>
              </div>
              <div className="p-4">
                <ul className="space-y-2 text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">1</div>
                    <span>Create your agency account</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">2</div>
                    <span>Configure your profile settings</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">3</div>
                    <span>Add your first property listing</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">4</div>
                    <span>Publish to international portals</span>
                  </li>
                </ul>
                <Button variant="outline" className="mt-4 w-full gap-2">
                  <FileText className="h-4 w-4" />
                  View Full Guide
                </Button>
              </div>
            </div>
            
            <div className="border border-gray-200 rounded-lg overflow-hidden">
              <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <h3 className="font-medium text-gray-800">Maximizing Your Success</h3>
              </div>
              <div className="p-4">
                <ul className="space-y-2 text-gray-600">
                  <li className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">1</div>
                    <span>Understand your target markets</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">2</div>
                    <span>Select properties with international appeal</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">3</div>
                    <span>Provide complete, detailed information</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs">4</div>
                    <span>Update listings regularly</span>
                  </li>
                </ul>
                <Button variant="outline" className="mt-4 w-full gap-2">
                  <FileText className="h-4 w-4" />
                  View Full Guide
                </Button>
              </div>
            </div>
          </div>
          
          <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
            <BookOpen className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="text-sm">
              <h4 className="font-medium text-blue-800">Learning Resources</h4>
              <p className="text-blue-700 mb-2">Access our comprehensive library of tutorials and guides.</p>
              <Button size="sm" className="bg-white text-blue-600 border border-blue-300 hover:bg-blue-50 gap-2">
                Browse Resources
                <ExternalLink className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </TabsContent>
        
        <TabsContent value="contact" className="bg-white p-6 rounded-lg shadow-sm">
          <h2 className="text-xl font-medium text-gray-900 mb-4">Contact Support</h2>
          <div className="flex items-center gap-3">
            <Mail className="h-5 w-5 text-gray-500" />
            <span className="text-gray-800">george@ayla-app.com</span>
          </div>
        </TabsContent>
      </Tabs>
    </PageLayout>
  );
};

export default HelpPage;