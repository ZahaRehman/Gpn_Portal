import React from "react";
import { useNavigate } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, HelpCircle, Mail } from "lucide-react";
import { Header } from "@/components/layout/Header";
import { partnerPortals, pricingInfo, unavailableCountries, faqQuestions } from "@/data/faqData";

const PublicFaqPage = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <Header toggleSidebar={() => {}} isLoggedIn={false} />
      
      <div className="container mx-auto px-4 pt-32 pb-16">
        <Button 
          variant="ghost" 
          onClick={() => navigate("/")} 
          className="mb-6 text-rea-snowgun-600 hover:text-rea-red"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Home
        </Button>
        
        <div className="max-w-4xl mx-auto">
          <div className="bg-white p-8 rounded-xl shadow-sm border border-rea-snowgun-100 mb-10">
            <div className="flex items-center gap-4 border-b border-rea-snowgun-100 pb-6 mb-6">
              <div className="w-12 h-12 bg-rea-red/10 rounded-full flex items-center justify-center">
                <HelpCircle className="h-6 w-6 text-rea-red" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-rea-snowgun-800">Frequently Asked Questions</h1>
                <p className="text-rea-snowgun-600">Everything you need to know about the REA GPN Publishing Portal</p>
              </div>
            </div>
            
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="item-1">
                <AccordionTrigger className="text-left font-medium text-rea-snowgun-800">
                  {faqQuestions.whatIsGpn.question}
                </AccordionTrigger>
                <AccordionContent className="text-rea-snowgun-600">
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
                <AccordionTrigger className="text-left font-medium text-rea-snowgun-800">
                  {faqQuestions.potentialBuyers.question}
                </AccordionTrigger>
                <AccordionContent className="text-rea-snowgun-600">
                  Our platform receives quality visitors actively looking for international properties across all {partnerPortals.length} partner sites (and growing). Each partner site is a market leader in their country, ensuring your properties get maximum exposure to serious buyers.
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="item-3">
                <AccordionTrigger className="text-left font-medium text-rea-snowgun-800">
                  {faqQuestions.howBuyersFind.question}
                </AccordionTrigger>
                <AccordionContent className="text-rea-snowgun-600">
                  <ul className="list-disc pl-6 space-y-1">
                    <li>Strong SEO performance: GPN listings typically appear in the top 5 search results (often #1) when buyers search for international properties</li>
                    <li>Direct visibility on major property platforms</li>
                    <li>Your listings appear under the 'International' section of all partner sites</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="item-4">
                <AccordionTrigger className="text-left font-medium text-rea-snowgun-800">
                  {faqQuestions.buyerContact.question}
                </AccordionTrigger>
                <AccordionContent className="text-rea-snowgun-600">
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
                <AccordionTrigger className="text-left font-medium text-rea-snowgun-800">
                  {faqQuestions.costs.question}
                </AccordionTrigger>
                <AccordionContent className="text-rea-snowgun-600">
                  <p className="mb-2">We offer simple, transparent pricing:</p>
                  <ul className="list-disc pl-6 space-y-1 mb-2">
                    <li><strong>One-time setup fee:</strong> ${pricingInfo.setupFee} (charged once when your account is verified)</li>
                    <li><strong>Base monthly fee:</strong> ${pricingInfo.baseFee}/month (includes up to {pricingInfo.includedListings} listings)</li>
                    <li><strong>Additional listings:</strong> ${pricingInfo.additionalRates.tier1.rate.toFixed(2)} to ${pricingInfo.additionalRates.tier4.rate.toFixed(2)} per listing per month (progressive rates - the more you list, the lower the per-listing cost)</li>
                    <li><strong>No charges</strong> for months with zero active listings</li>
                  </ul>
                  <p>Monthly billing begins only when you publish your first listing. For detailed pricing tiers, please sign up for an account.</p>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="item-6">
                <AccordionTrigger className="text-left font-medium text-rea-snowgun-800">
                  {faqQuestions.howToJoin.question}
                </AccordionTrigger>
                <AccordionContent className="text-rea-snowgun-600">
                  <p className="mb-2">The sign-up process is straightforward with our online portal:</p>
                  <ol className="list-decimal pl-6 space-y-1">
                    <li>Create your account (with email verification)</li>
                    <li>Complete your agency profile</li>
                    <li>Upload verification documents</li>
                    <li>Set up payment details</li>
                    <li>Review and accept terms & conditions</li>
                    <li>Your application will be reviewed, and properties can go live after approval</li>
                  </ol>
                </AccordionContent>
              </AccordionItem>
              
              <AccordionItem value="item-7">
                <AccordionTrigger className="text-left font-medium text-rea-snowgun-800">
                  {faqQuestions.locationRestrictions.question}
                </AccordionTrigger>
                <AccordionContent className="text-rea-snowgun-600">
                  <p className="mb-2">Yes, we cannot accept properties located in the following countries and regions:</p>
                  <p>{unavailableCountries.join(", ")}</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
          
          <div className="bg-rea-snowgun-50 p-6 rounded-lg border border-rea-snowgun-100 mb-10">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-rea-red/10 rounded-full flex items-center justify-center flex-shrink-0">
                <Mail className="h-5 w-5 text-rea-red" />
              </div>
              <div>
                <h2 className="text-lg font-medium text-rea-snowgun-800 mb-2">Still have questions?</h2>
                <p className="text-rea-snowgun-600 mb-4">Our team is here to help. Reach out to us at george@ayla-app.com</p>
                <Button className="bg-rea-red hover:bg-rea-red/90">
                  Get in Touch
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Footer */}
      <footer className="py-8 border-t border-rea-snowgun-100">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="w-8 h-8 bg-rea-red rounded flex items-center justify-center mr-2">
                <span className="text-white font-bold text-xs">REA</span>
              </div>
              <span className="font-bold text-lg text-rea-snowgun-700">GPN</span>
            </div>
            <div className="text-rea-snowgun-500 text-sm">
              © {new Date().getFullYear()} REA Group Ltd. All rights reserved.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PublicFaqPage;