// Centralized FAQ data - edit this file to update FAQs across all pages

export interface FaqItem {
  id: string;
  question: string;
  answer: React.ReactNode;
}

export const partnerPortals = [
  {
    name: "realtor.com/international",
    url: "https://www.realtor.com/international",
    description: "The most trusted real estate platform that US professionals rely on",
  },
  {
    name: "realestate.com.au/international",
    url: "https://www.realestate.com.au/International",
    description: "Australia's absolute #1 property platform with dominant market share",
  },
  {
    name: "housing.com/international",
    url: "https://housing.com/international/",
    description: "India",
  },
  {
    name: "trademeproperty.co.nz/international",
    url: "https://trademeproperty.co.nz/international",
    description: "New Zealand",
  },
  {
    name: "realestate.com.kh/international",
    url: "https://www.realestate.com.kh/international/",
    description: "Cambodia",
  },
  {
    name: "fazwaz.id/international",
    url: "https://www.fazwaz.id/international",
    description: "Indonesia",
  },
  {
    name: "fazwaz.co.th/international",
    url: "https://www.fazwaz.co.th/international",
    description: "Thailand",
  },
];

export const pricingInfo = {
  setupFee: 320,
  baseFee: 165,
  includedListings: 50,
  additionalRates: {
    tier1: { range: "51-200", rate: 1.5 },
    tier2: { range: "201-1,000", rate: 0.8 },
    tier3: { range: "1,001-5,000", rate: 0.5 },
    tier4: { range: "5,001+", rate: 0.4 },
  },
};

export const unavailableCountries = [
  // GPN Platform countries (already have local portals)
  "Australia",
  "United States",
  "New Zealand",
  "India",
  "Indonesia",
  "Cambodia",
  "Philippines",
  "Thailand",
  // Sanctioned countries
  "Cuba",
  "Iran",
  "North Korea",
  "Syria",
  "Russia",
  "Belarus",
  "Myanmar",
  "Venezuela",
  "Sudan",
  "Zimbabwe",
  "Crimea",
  "Donetsk",
  "Luhansk",
];

export const faqQuestions = {
  whatIsGpn: {
    id: "what-is-gpn",
    question: "What is GPN and how can it help my agency?",
  },
  potentialBuyers: {
    id: "potential-buyers",
    question: "How many potential buyers can I reach?",
  },
  howBuyersFind: {
    id: "how-buyers-find",
    question: "How will buyers find my properties?",
  },
  buyerContact: {
    id: "buyer-contact",
    question: "How do buyers contact me?",
  },
  costs: {
    id: "costs",
    question: "What are the costs involved?",
  },
  howToJoin: {
    id: "how-to-join",
    question: "How do I join?",
  },
  locationRestrictions: {
    id: "location-restrictions",
    question: "Are there any location restrictions?",
  },
};
