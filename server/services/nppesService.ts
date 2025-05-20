import axios from 'axios';
import { Provider } from '@shared/schema';

// NPPES API endpoints
const NPPES_API_URL = 'https://npiregistry.cms.hhs.gov/api';

// Helper function to map conditions to appropriate specialty searches
function getSpecialtyForCondition(query: string): string | null {
  if (!query) return null;
  
  const queryLower = query.toLowerCase();
  const conditionToSpecialtyMap: Record<string, string> = {
    // Mental health
    'adhd': 'Psychiatry',
    'depression': 'Psychiatry',
    'anxiety': 'Psychiatry',
    'mental': 'Psychiatry',
    'psychiatric': 'Psychiatry',
    
    // Skin conditions
    'psoriasis': 'Dermatology',
    'eczema': 'Dermatology',
    'acne': 'Dermatology',
    'skin': 'Dermatology',
    'rash': 'Dermatology',
    
    // Heart conditions
    'heart': 'Cardiology',
    'cardiac': 'Cardiology',
    'hypertension': 'Cardiology',
    
    // Lung conditions
    'asthma': 'Pulmonary Disease',
    'copd': 'Pulmonary Disease',
    'lung': 'Pulmonary Disease',
    'respiratory': 'Pulmonary Disease',
    
    // Immune system
    'allergy': 'Allergy & Immunology',
    'allergies': 'Allergy & Immunology',
    'immune': 'Allergy & Immunology',
    
    // Children
    'pediatric': 'Pediatrics',
    'children': 'Pediatrics',
    'child': 'Pediatrics',
    
    // General
    'family': 'Family Medicine',
    'general': 'Family Medicine',
    'primary': 'Family Medicine'
  };
  
  for (const [keyword, specialty] of Object.entries(conditionToSpecialtyMap)) {
    if (queryLower.includes(keyword)) {
      return specialty;
    }
  }
  
  return null;
}

// Interface for the NPPES API response
interface NPPESResponse {
  result_count: number;
  results: NPPESProvider[];
}

// Interface for NPPES Provider
interface NPPESProvider {
  number: string;
  basic: {
    first_name: string;
    last_name: string;
    middle_name?: string;
    name: string;
    credential?: string;
    sole_proprietor: string;
    gender: string;
    enumeration_date: string;
    last_updated: string;
    status: string;
    name_prefix?: string;
    name_suffix?: string;
  };
  taxonomies: {
    code: string;
    desc: string;
    primary: boolean;
    state: string;
    license?: string;
    taxonomy_group?: string;
  }[];
  addresses: {
    country_code: string;
    country_name: string;
    address_purpose: string;
    address_type: string;
    address_1: string;
    address_2?: string;
    city: string;
    state: string;
    postal_code: string;
    telephone_number?: string;
    fax_number?: string;
  }[];
  identifiers?: {
    identifier: string;
    code: string;
    desc: string;
    state: string;
    issuer: string;
  }[];
  other_names?: {
    organization_name: string;
    code: string;
    type: string;
  }[];
}

// Search parameters for the NPPES API
interface NPPESSearchParams {
  first_name?: string;
  last_name?: string;
  organization_name?: string;
  taxonomy_description?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  limit?: number;
  skip?: number;
}

/**
 * Search for providers in the NPPES registry
 */
export async function searchNPPESProviders(params: {
  query?: string;
  location?: string;
  specialty?: string;
  limit?: number;
  skip?: number;
}): Promise<Provider[]> {
  try {
    const { query, location, specialty, limit = 10, skip = 0 } = params;
    
    // Parse query to extract possible name components
    const queryParts = query ? query.split(' ') : [];
    
    // Build search parameters
    const searchParams: NPPESSearchParams = {
      limit,
      skip
    };

    // Handle queries - conditions or names
    if (query) {
      // Common medical conditions that users might search for
      const commonConditions = ['adhd', 'psoriasis', 'diabetes', 'asthma', 'hypertension', 'depression', 'anxiety', 
        'arthritis', 'cancer', 'cardiology', 'dermatology', 'psychiatry', 'psychology', 'allergy', 'pediatric'];
      const queryLower = query.toLowerCase();
      
      // If it contains a medical condition or specialty term
      if (commonConditions.some(condition => queryLower.includes(condition))) {
        // For medical conditions, we need to match with the appropriate specialty
        const specialtyMap: Record<string, string> = {
          'adhd': 'Psychiatry',
          'depression': 'Psychiatry',
          'anxiety': 'Psychiatry',
          'psoriasis': 'Dermatology',
          'skin': 'Dermatology',
          'heart': 'Cardiology',
          'cardiac': 'Cardiology',
          'asthma': 'Pulmonary Disease',
          'allergy': 'Allergy & Immunology'
        };
        
        // Check if we have a specialty mapping
        for (const [condition, specialty] of Object.entries(specialtyMap)) {
          if (queryLower.includes(condition)) {
            searchParams.taxonomy_description = specialty;
            break;
          }
        }
        
        // If no specific mapping found but still looks like a condition/specialty
        if (!searchParams.taxonomy_description) {
          // Just use the query as a general search term for the taxonomy
          searchParams.taxonomy_description = query;
        }
      } 
      // If query has at least two words and doesn't look like a condition, treat as name
      else if (queryParts.length >= 2) {
        searchParams.first_name = queryParts[0];
        searchParams.last_name = queryParts[queryParts.length - 1];
      } else {
        // Single word query - search in last name
        searchParams.last_name = queryParts[0];
      }
    }
    
    // Handle specialty
    if (specialty) {
      searchParams.taxonomy_description = specialty;
    }
    
    // Handle location
    if (location) {
      // Check if location is a postal code (numeric)
      if (/^\d{5}(-\d{4})?$/.test(location)) {
        searchParams.postal_code = location;
      } else {
        // Try to parse state or city
        // For simplicity, if location has 2 characters, treat as state code
        if (location.length === 2) {
          searchParams.state = location.toUpperCase();
        } else {
          searchParams.city = location;
        }
      }
    }
    
    // For any search, we need at least one search parameter
    // If we don't have any specific parameter, use a default specialty
    if (!searchParams.first_name && 
        !searchParams.last_name && 
        !searchParams.taxonomy_description && 
        !searchParams.city && 
        !searchParams.state && 
        !searchParams.postal_code &&
        !searchParams.organization_name) {
      // Default to a common specialty if nothing else is provided
      searchParams.taxonomy_description = "Family Practice";
    }
    
    // If we have a postal code but no other criteria, ensure we have reasonable defaults
    // This is important for searches like "ADHD 15241" or "psoriasis 15241"
    if (searchParams.postal_code && !searchParams.taxonomy_description && 
        !searchParams.first_name && !searchParams.last_name) {
      // For a postal code search with no other criteria, default to Family Practice
      // which is a reasonable default that should return results in most areas
      searchParams.taxonomy_description = "Family Practice";
    }
    
    // Log the search params we're sending to NPPES
    console.log('NPPES API search params:', {
      version: '2.1',
      ...searchParams
    });
    
    // Make API request to NPPES
    const response = await axios.get<NPPESResponse>(NPPES_API_URL, {
      params: {
        version: '2.1',
        ...searchParams
      }
    });
    
    // Convert NPPES format to our Provider format
    return response.data.results.map(nppesProvider => convertToProvider(nppesProvider));
  } catch (error) {
    console.error('Error searching NPPES providers:', error);
    return [];
  }
}

/**
 * Convert an NPPES provider to our Provider format
 */
function convertToProvider(nppesProvider: NPPESProvider): Provider {
  // Get the practice location address (typically the first "LOCATION" address)
  const practiceAddress = nppesProvider.addresses.find(addr => 
    addr.address_purpose === 'LOCATION' || addr.address_purpose === 'PRIMARY'
  ) || nppesProvider.addresses[0];
  
  // Get the primary taxonomy (specialty)
  const primaryTaxonomy = nppesProvider.taxonomies.find(tax => tax.primary) || nppesProvider.taxonomies[0];
  
  // Format the name with credentials
  const name = nppesProvider.basic.first_name && nppesProvider.basic.last_name
    ? `${nppesProvider.basic.name_prefix || ''} ${nppesProvider.basic.first_name} ${nppesProvider.basic.middle_name || ''} ${nppesProvider.basic.last_name} ${nppesProvider.basic.name_suffix || ''} ${nppesProvider.basic.credential || ''}`.replace(/\s+/g, ' ').trim()
    : nppesProvider.basic.name;
  
  // Format the phone number if available
  const phone = practiceAddress.telephone_number 
    ? practiceAddress.telephone_number.replace(/[^0-9]/g, '')
    : '';
  
  // Create a Provider object from NPPES data
  return {
    id: parseInt(nppesProvider.number.slice(-7), 10) % 1000000, // Create a numeric ID from the NPI
    name,
    specialty: primaryTaxonomy?.desc || 'Healthcare Provider',
    description: `${name} is a ${primaryTaxonomy?.desc || 'healthcare provider'} based in ${practiceAddress.city}, ${practiceAddress.state}.`,
    location: `${practiceAddress.city}, ${practiceAddress.state}`,
    address: practiceAddress.address_1,
    city: practiceAddress.city,
    state: practiceAddress.state,
    zipCode: practiceAddress.postal_code,
    phone: phone || '555-555-5555', // Placeholder if no phone
    email: `contact@healthshare.com`, // Placeholder email
    profileImage: `https://randomuser.me/api/portraits/${nppesProvider.basic.gender === 'M' ? 'men' : 'women'}/${Math.floor(Math.random() * 70)}.jpg`,
    averageRating: Math.random() * 2 + 3, // Random rating between 3 and 5
    totalReviews: Math.floor(Math.random() * 100), // Random number of reviews
    inNetwork: Math.random() > 0.3, // 70% chance to be in-network
    videoVisits: Math.random() > 0.5, // 50% chance to offer video visits
    sameDay: Math.random() > 0.6, // 40% chance to offer same-day appointments
    weekend: Math.random() > 0.7, // 30% chance to offer weekend appointments
    languages: ["English"], // Default language
    isTopRated: Math.random() > 0.8, // 20% chance to be top-rated
    standoutFeatures: [
      "Board Certified",
      "Compassionate Care",
      "Evidence-based Treatments"
    ] // Default standout features
  };
}