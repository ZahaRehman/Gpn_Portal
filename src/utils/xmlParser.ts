// XML Parser utility for listing formatted content

export interface ParsedAddress {
  streetNumber?: string;
  streetName?: string;
  city?: string;
  state?: string;
  country?: string;
  postCode?: string;
  unitNumber?: string;
  latitude?: string;
  longitude?: string;
}

export interface ParsedImage {
  path: string;
  type: string;
}

export interface ParsedAgent {
  agencyId?: string;
  agentId?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  primaryPhone?: string;
}

export interface ParsedAgency {
  agencyId?: string;
  name?: string;
  phone?: string;
  email?: string;
  website?: string;
  address?: ParsedAddress;
}

export interface ParsedResidentialData {
  houseSize?: string;
  houseSizeUnits?: string;
  landSize?: string;
  landSizeUnits?: string;
  newConstruction?: boolean;
  bedrooms?: number;
  bathrooms?: number;
  carSpaces?: number;
}

export interface ParsedSaleData {
  price?: string;
  currencyCode?: string;
  hidePrice?: boolean;
}

export interface ParsedListing {
  listingId?: string;
  listingUrl?: string;
  listingChannel?: string;
  listingCategory?: string;
  propertyType?: string;
  title?: string;
  description?: string;
  address?: ParsedAddress;
  saleData?: ParsedSaleData;
  images: ParsedImage[];
  agents: ParsedAgent[];
  agencies: ParsedAgency[];
  residentialData?: ParsedResidentialData;
  isActive?: boolean;
  languageCode?: string;
  modifiedTimestamp?: string;
  entryTimestamp?: string;
}

// Helper to get text content from an element
const getTextContent = (parent: Element, tagName: string): string | undefined => {
  const element = parent.getElementsByTagName(tagName)[0];
  return element?.textContent?.trim() || undefined;
};

// Helper to get attribute value
const getAttribute = (element: Element, attrName: string): string | undefined => {
  return element.getAttribute(attrName) || undefined;
};

// Parse address element
const parseAddress = (addressElement: Element | null): ParsedAddress | undefined => {
  if (!addressElement) return undefined;
  
  return {
    streetNumber: getTextContent(addressElement, 'street-number'),
    streetName: getTextContent(addressElement, 'street-name'),
    city: getTextContent(addressElement, 'city'),
    state: getTextContent(addressElement, 'state'),
    country: getTextContent(addressElement, 'country'),
    postCode: getTextContent(addressElement, 'post-code'),
    unitNumber: getTextContent(addressElement, 'unit-number'),
    latitude: getTextContent(addressElement, 'latitude'),
    longitude: getTextContent(addressElement, 'longitude'),
  };
};

// Parse images
const parseImages = (imagesElement: Element | null): ParsedImage[] => {
  if (!imagesElement) return [];
  
  const images: ParsedImage[] = [];
  const imageElements = imagesElement.getElementsByTagName('image');
  
  for (let i = 0; i < imageElements.length; i++) {
    const img = imageElements[i];
    const path = getTextContent(img, 'image-path');
    const type = getTextContent(img, 'type') || 'photo';
    
    if (path) {
      images.push({ path, type });
    }
  }
  
  return images;
};

// Parse agents
const parseAgents = (agentsElement: Element | null): ParsedAgent[] => {
  if (!agentsElement) return [];
  
  const agents: ParsedAgent[] = [];
  const agentElements = agentsElement.getElementsByTagName('agent');
  
  for (let i = 0; i < agentElements.length; i++) {
    const agent = agentElements[i];
    agents.push({
      agencyId: getTextContent(agent, 'agency-id'),
      agentId: getTextContent(agent, 'agent-id'),
      email: getTextContent(agent, 'email'),
      firstName: getTextContent(agent, 'first-name'),
      lastName: getTextContent(agent, 'last-name'),
      primaryPhone: getTextContent(agent, 'primary-phone'),
    });
  }
  
  return agents;
};

// Parse agencies
const parseAgencies = (agenciesElement: Element | null): ParsedAgency[] => {
  if (!agenciesElement) return [];
  
  const agencies: ParsedAgency[] = [];
  const agencyElements = agenciesElement.getElementsByTagName('agency');
  
  for (let i = 0; i < agencyElements.length; i++) {
    const agency = agencyElements[i];
    const addressEl = agency.getElementsByTagName('address')[0];
    
    agencies.push({
      agencyId: getTextContent(agency, 'agency-id'),
      name: getTextContent(agency, 'name'),
      phone: getTextContent(agency, 'phone'),
      email: getTextContent(agency, 'email'),
      website: getTextContent(agency, 'website'),
      address: parseAddress(addressEl),
    });
  }
  
  return agencies;
};

// Parse residential data
const parseResidentialData = (residentialElement: Element | null): ParsedResidentialData | undefined => {
  if (!residentialElement) return undefined;
  
  const houseSizeEl = residentialElement.getElementsByTagName('house-size')[0];
  const landSizeEl = residentialElement.getElementsByTagName('land_size')[0] || 
                     residentialElement.getElementsByTagName('land-size')[0];
  
  return {
    houseSize: houseSizeEl?.textContent?.trim(),
    houseSizeUnits: houseSizeEl?.getAttribute('units') || undefined,
    landSize: landSizeEl?.textContent?.trim(),
    landSizeUnits: landSizeEl?.getAttribute('units') || undefined,
    newConstruction: getTextContent(residentialElement, 'new-construction') === 'true',
    bedrooms: parseInt(getTextContent(residentialElement, 'bedroom') || '0') || undefined,
    bathrooms: parseInt(getTextContent(residentialElement, 'bathroom') || '0') || undefined,
    carSpaces: parseInt(getTextContent(residentialElement, 'car-spaces') || '0') || undefined,
  };
};

// Parse sale data
const parseSaleData = (saleDataElement: Element | null): ParsedSaleData | undefined => {
  if (!saleDataElement) return undefined;
  
  const priceEl = saleDataElement.getElementsByTagName('price')[1] || 
                  saleDataElement.getElementsByTagName('price')[0];
  
  return {
    price: priceEl?.textContent?.trim(),
    currencyCode: priceEl?.getAttribute('currency-code') || undefined,
    hidePrice: getTextContent(saleDataElement, 'hide-price') === 'true',
  };
};

// Decode HTML entities in description
export const decodeHtmlEntities = (text: string): string => {
  if (!text) return '';
  
  return text
    .replace(/&amp;lt;/g, '<')
    .replace(/&amp;gt;/g, '>')
    .replace(/&amp;amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '\"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
};

// Convert HTML-like description to readable text
export const formatDescription = (description: string): string => {
  if (!description) return '';
  
  // First decode HTML entities
  let decoded = decodeHtmlEntities(description);
  
  // Convert <br> tags to newlines
  decoded = decoded.replace(/<br\s*\/?>/gi, '\n');
  
  // Remove other HTML tags but keep content
  decoded = decoded.replace(/<[^>]*>/g, '');
  
  // Clean up multiple newlines
  decoded = decoded.replace(/\n{3,}/g, '\n\n');
  
  return decoded.trim();
};

// Main parse function
export const parseXML = (xmlString: string): ParsedListing | null => {
  if (!xmlString) return null;
  
  try {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlString, 'text/xml');
    
    // Check for parse errors
    const parseError = doc.getElementsByTagName('parsererror')[0];
    if (parseError) {
      console.error('XML Parse Error:', parseError.textContent);
      return null;
    }
    
    const listing = doc.getElementsByTagName('listing')[0];
    if (!listing) {
      console.error('No listing element found');
      return null;
    }
    
    const propertyAddress = listing.getElementsByTagName('property-address')[0];
    const propertyImages = listing.getElementsByTagName('property-images')[0];
    const agentsElement = listing.getElementsByTagName('agents')[0];
    const agenciesElement = listing.getElementsByTagName('agencies')[0];
    const residentialData = listing.getElementsByTagName('residential-data')[0];
    const saleData = listing.getElementsByTagName('sale-data')[0];
    
    return {
      listingId: getTextContent(listing, 'listing-id') || getAttribute(listing, 'listing-id'),
      listingUrl: getTextContent(listing, 'listing-url'),
      listingChannel: getTextContent(listing, 'listing-channel'),
      listingCategory: getTextContent(listing, 'listing-category'),
      propertyType: getTextContent(listing, 'property-type'),
      title: getTextContent(listing, 'title'),
      description: getTextContent(listing, 'description'),
      address: parseAddress(propertyAddress),
      saleData: parseSaleData(saleData),
      images: parseImages(propertyImages),
      agents: parseAgents(agentsElement),
      agencies: parseAgencies(agenciesElement),
      residentialData: parseResidentialData(residentialData),
      isActive: getAttribute(listing, 'active') === 'true',
      languageCode: getAttribute(listing, 'language-code'),
      modifiedTimestamp: getAttribute(listing, 'modified-timestamp'),
      entryTimestamp: getAttribute(listing, 'entry-timestamp'),
    };
  } catch (error) {
    console.error('Error parsing XML:', error);
    return null;
  }
};
