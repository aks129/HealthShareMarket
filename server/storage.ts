import { 
  users, type User, type InsertUser,
  providers, type Provider, type InsertProvider,
  services, type Service, type InsertService,
  reviews, type Review, type InsertReview,
  appointments, type Appointment, type InsertAppointment,
  resources, type Resource, type InsertResource,
  insurancePlans, type InsurancePlan, type InsertInsurancePlan,
  healthDataConnections, type HealthDataConnection, type InsertHealthDataConnection,
  qualityMetrics, type QualityMetric, type InsertQualityMetric
} from "@shared/schema";
import { eq, like, and, or, sql } from "drizzle-orm";
import { db } from "./db";

// Interface for storage methods
export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  authenticateUser(email: string, password: string): Promise<User | undefined>;
  
  // Provider methods
  getAllProviders(): Promise<Provider[]>;
  getProvider(id: number): Promise<Provider | undefined>;
  searchProviders(params: {service?: string, location?: string, specialty?: string, providerType?: string, insurancePlan?: string, quality?: number, hedisScore?: number}): Promise<Provider[]>;
  getTopRatedProviders(limit?: number): Promise<Provider[]>;
  getProvidersWithFilters(filters: {
    specialty?: string[], 
    providerType?: string[], 
    insurancePlan?: string[],
    quality?: number,
    hedisScore?: number,
    location?: string,
    zipCode?: string,
    acceptsNewPatients?: boolean,
    telehealth?: boolean,
    servicesOffered?: string[]
  }): Promise<Provider[]>;
  
  // Service methods
  getAllServices(): Promise<Service[]>;
  getService(id: number): Promise<Service | undefined>;
  getServicesByProvider(providerId: number): Promise<Service[]>;
  getServiceCategories(): Promise<string[]>;
  
  // Review methods
  getAllReviews(): Promise<Review[]>;
  getReview(id: number): Promise<Review | undefined>;
  getReviewsByProvider(providerId: number): Promise<Review[]>;
  createReview(review: InsertReview): Promise<Review>;
  
  // Appointment methods
  createAppointment(appointment: InsertAppointment): Promise<Appointment>;
  getAppointmentsByUser(userId: number): Promise<Appointment[]>;
  
  // Resource methods
  getAllResources(): Promise<Resource[]>;
  getResource(id: number): Promise<Resource | undefined>;

  // Specialty methods
  getAllSpecialties(): Promise<string[]>;
  
  // Insurance methods
  getAllInsurancePlans(): Promise<InsurancePlan[]>;
  getInsurancePlan(id: number): Promise<InsurancePlan | undefined>;
  getInsurancePlansByProvider(providerId: number): Promise<InsurancePlan[]>;
  
  // Health Data methods
  connectHealthData(connection: InsertHealthDataConnection): Promise<HealthDataConnection>;
  getUserHealthDataConnections(userId: number): Promise<HealthDataConnection[]>;
  
  // Quality Metrics methods
  getProviderQualityMetrics(providerId: number): Promise<QualityMetric[]>;
  
  // Sample Data methods
  loadSampleData(): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.id, id));
      return user || undefined;
    } catch (error) {
      console.error('Error getting user:', error);
      return undefined;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const [user] = await db.select().from(users).where(eq(users.email, email));
      return user || undefined;
    } catch (error) {
      console.error('Error getting user by email:', error);
      return undefined;
    }
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async authenticateUser(email: string, password: string): Promise<User | undefined> {
    try {
      const user = await this.getUserByEmail(email);
      if (user && user.password === password) {
        return user;
      }
      return undefined;
    } catch (error) {
      console.error('Error authenticating user:', error);
      return undefined;
    }
  }

  // Provider methods
  async getAllProviders(): Promise<Provider[]> {
    try {
      return await db.select().from(providers);
    } catch (error) {
      console.error('Error getting all providers:', error);
      return [];
    }
  }

  async getProvider(id: number): Promise<Provider | undefined> {
    try {
      const [provider] = await db.select().from(providers).where(eq(providers.id, id));
      return provider || undefined;
    } catch (error) {
      console.error('Error getting provider:', error);
      return undefined;
    }
  }

  async searchProviders(params: {
    service?: string, 
    location?: string, 
    specialty?: string, 
    providerType?: string, 
    insurancePlan?: string, 
    quality?: number, 
    hedisScore?: number
  }): Promise<Provider[]> {
    try {
      // Basic search handling
      let allProviders = await db.select().from(providers);
      
      // Filter providers based on the search criteria
      return allProviders.filter(provider => {
        // Check if provider matches specialty
        if (params.specialty && !provider.specialty.toLowerCase().includes(params.specialty.toLowerCase())) {
          return false;
        }
        
        // Check if provider matches location
        if (params.location) {
          const locationLower = params.location.toLowerCase();
          const matchesLocation = 
            provider.city?.toLowerCase().includes(locationLower) || 
            provider.state?.toLowerCase().includes(locationLower) || 
            provider.zipCode?.includes(params.location);
            
          if (!matchesLocation) {
            return false;
          }
        }
        
        // For service search, we'll do a simpler approach for now
        if (params.service) {
          const serviceLower = params.service.toLowerCase();
          // Check if service is in name or specialty as a simple fallback
          const matchesService = 
            provider.name.toLowerCase().includes(serviceLower) || 
            provider.specialty.toLowerCase().includes(serviceLower);
            
          if (!matchesService) {
            return false;
          }
        }
        
        // Check provider type
        if (params.providerType && provider.providerType !== params.providerType) {
          return false;
        }
        
        // Check insurance plan
        if (params.insurancePlan && provider.insuranceAccepted) {
          if (!provider.insuranceAccepted.includes(params.insurancePlan)) {
            return false;
          }
        }
        
        // Check quality rating
        if (params.quality && provider.qualityRating) {
          if (provider.qualityRating < params.quality) {
            return false;
          }
        }
        
        // Check HEDIS score
        if (params.hedisScore && provider.hedisScore) {
          if (provider.hedisScore < params.hedisScore) {
            return false;
          }
        }
        
        return true;
      });
    } catch (error) {
      console.error('Provider search error:', error);
      return [];
    }
  }
  
  async getTopRatedProviders(limit: number = 5): Promise<Provider[]> {
    try {
      // Get all providers and sort by rating
      const allProviders = await this.getAllProviders();
      return allProviders
        .filter(p => p.averageRating !== null && p.averageRating !== undefined)
        .sort((a, b) => {
          const ratingA = a.averageRating || 0;
          const ratingB = b.averageRating || 0;
          return ratingB - ratingA;
        })
        .slice(0, limit);
    } catch (error) {
      console.error('Error getting top rated providers:', error);
      return [];
    }
  }
  
  async getProvidersWithFilters(filters: {
    specialty?: string[], 
    providerType?: string[], 
    insurancePlan?: string[],
    quality?: number,
    hedisScore?: number,
    location?: string,
    zipCode?: string,
    acceptsNewPatients?: boolean,
    telehealth?: boolean,
    servicesOffered?: string[]
  }): Promise<Provider[]> {
    try {
      // Get all providers
      let filteredProviders = await this.getAllProviders();
      
      // Apply filters
      if (filters.specialty && filters.specialty.length > 0) {
        filteredProviders = filteredProviders.filter(provider => 
          filters.specialty!.some(spec => 
            provider.specialty.toLowerCase().includes(spec.toLowerCase())
          )
        );
      }
      
      if (filters.providerType && filters.providerType.length > 0) {
        filteredProviders = filteredProviders.filter(provider => 
          filters.providerType!.includes(provider.providerType || '')
        );
      }
      
      if (filters.insurancePlan && filters.insurancePlan.length > 0 && filteredProviders.length > 0) {
        filteredProviders = filteredProviders.filter(provider => 
          provider.insuranceAccepted && 
          filters.insurancePlan!.some(plan => 
            provider.insuranceAccepted!.includes(plan)
          )
        );
      }
      
      if (filters.quality && filters.quality > 0) {
        filteredProviders = filteredProviders.filter(provider => 
          provider.qualityRating && provider.qualityRating >= filters.quality!
        );
      }
      
      if (filters.hedisScore && filters.hedisScore > 0) {
        filteredProviders = filteredProviders.filter(provider => 
          provider.hedisScore && provider.hedisScore >= filters.hedisScore!
        );
      }
      
      if (filters.location) {
        const locationLower = filters.location.toLowerCase();
        filteredProviders = filteredProviders.filter(provider => 
          provider.city.toLowerCase().includes(locationLower) || 
          provider.state.toLowerCase().includes(locationLower) || 
          provider.location.toLowerCase().includes(locationLower)
        );
      }
      
      if (filters.zipCode) {
        filteredProviders = filteredProviders.filter(provider => 
          provider.zipCode.includes(filters.zipCode!)
        );
      }
      
      if (filters.acceptsNewPatients !== undefined) {
        filteredProviders = filteredProviders.filter(provider => 
          provider.acceptsNewPatients === filters.acceptsNewPatients
        );
      }
      
      if (filters.telehealth !== undefined) {
        filteredProviders = filteredProviders.filter(provider => 
          provider.telehealth === filters.telehealth
        );
      }
      
      if (filters.servicesOffered && filters.servicesOffered.length > 0 && filteredProviders.length > 0) {
        filteredProviders = filteredProviders.filter(provider => 
          provider.servicesOffered && 
          filters.servicesOffered!.some(service => 
            provider.servicesOffered!.includes(service)
          )
        );
      }
      
      return filteredProviders;
    } catch (error) {
      console.error('Error filtering providers:', error);
      return [];
    }
  }

  // Service methods
  async getAllServices(): Promise<Service[]> {
    try {
      return await db.select().from(services);
    } catch (error) {
      console.error('Error getting all services:', error);
      return [];
    }
  }

  async getService(id: number): Promise<Service | undefined> {
    try {
      const [service] = await db.select().from(services).where(eq(services.id, id));
      return service || undefined;
    } catch (error) {
      console.error('Error getting service:', error);
      return undefined;
    }
  }

  async getServicesByProvider(providerId: number): Promise<Service[]> {
    try {
      return await db.select().from(services).where(eq(services.providerId, providerId));
    } catch (error) {
      console.error('Error getting services by provider:', error);
      return [];
    }
  }

  async getServiceCategories(): Promise<string[]> {
    try {
      const allServices = await this.getAllServices();
      const categories = [...new Set(allServices.map(service => service.category))];
      return categories;
    } catch (error) {
      console.error('Error getting service categories:', error);
      return [];
    }
  }

  // Review methods
  async getAllReviews(): Promise<Review[]> {
    try {
      return await db.select().from(reviews);
    } catch (error) {
      console.error('Error getting all reviews:', error);
      return [];
    }
  }

  async getReview(id: number): Promise<Review | undefined> {
    try {
      const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
      return review || undefined;
    } catch (error) {
      console.error('Error getting review:', error);
      return undefined;
    }
  }

  async getReviewsByProvider(providerId: number): Promise<Review[]> {
    try {
      return await db.select()
        .from(reviews)
        .where(eq(reviews.providerId, providerId));
    } catch (error) {
      console.error('Error getting reviews by provider:', error);
      return [];
    }
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    try {
      const [review] = await db
        .insert(reviews)
        .values(insertReview)
        .returning();
      
      // Update provider average rating
      const providerReviews = await this.getReviewsByProvider(review.providerId);
      const totalRating = providerReviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / providerReviews.length;
      
      await db
        .update(providers)
        .set({
          averageRating,
          totalReviews: providerReviews.length
        })
        .where(eq(providers.id, review.providerId));
      
      return review;
    } catch (error) {
      console.error('Error creating review:', error);
      throw error;
    }
  }

  // Appointment methods
  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    try {
      const [appointment] = await db
        .insert(appointments)
        .values(insertAppointment)
        .returning();
      return appointment;
    } catch (error) {
      console.error('Error creating appointment:', error);
      throw error;
    }
  }

  async getAppointmentsByUser(userId: number): Promise<Appointment[]> {
    try {
      return await db.select()
        .from(appointments)
        .where(eq(appointments.userId, userId));
    } catch (error) {
      console.error('Error getting appointments by user:', error);
      return [];
    }
  }

  // Resource methods
  async getAllResources(): Promise<Resource[]> {
    try {
      return await db.select().from(resources);
    } catch (error) {
      console.error('Error getting all resources:', error);
      return [];
    }
  }

  async getResource(id: number): Promise<Resource | undefined> {
    try {
      const [resource] = await db.select().from(resources).where(eq(resources.id, id));
      return resource || undefined;
    } catch (error) {
      console.error('Error getting resource:', error);
      return undefined;
    }
  }

  // Specialty methods
  async getAllSpecialties(): Promise<string[]> {
    try {
      const allProviders = await this.getAllProviders();
      // Create a simple array of unique specialties without using Set
      const specialtiesMap: {[key: string]: boolean} = {};
      allProviders.forEach(provider => {
        specialtiesMap[provider.specialty] = true;
      });
      return Object.keys(specialtiesMap);
    } catch (error) {
      console.error('Error getting specialties:', error);
      return [];
    }
  }
  
  // Insurance plans methods
  async getAllInsurancePlans(): Promise<InsurancePlan[]> {
    try {
      return await db.select().from(insurancePlans);
    } catch (error) {
      console.error('Error getting all insurance plans:', error);
      return [];
    }
  }
  
  async getInsurancePlan(id: number): Promise<InsurancePlan | undefined> {
    try {
      const [plan] = await db.select().from(insurancePlans).where(eq(insurancePlans.id, id));
      return plan || undefined;
    } catch (error) {
      console.error('Error getting insurance plan:', error);
      return undefined;
    }
  }
  
  async getInsurancePlansByProvider(providerId: number): Promise<InsurancePlan[]> {
    try {
      // Get the provider first to access insuranceAccepted array
      const provider = await this.getProvider(providerId);
      if (!provider || !provider.insuranceAccepted || provider.insuranceAccepted.length === 0) {
        return [];
      }
      
      // Get all insurance plans and filter by the ones the provider accepts
      const allPlans = await this.getAllInsurancePlans();
      return allPlans.filter(plan => 
        provider.insuranceAccepted!.includes(plan.name)
      );
    } catch (error) {
      console.error('Error getting insurance plans by provider:', error);
      return [];
    }
  }
  
  // Health data connection methods
  async connectHealthData(connection: InsertHealthDataConnection): Promise<HealthDataConnection> {
    try {
      const [healthConnection] = await db
        .insert(healthDataConnections)
        .values(connection)
        .returning();
      return healthConnection;
    } catch (error) {
      console.error('Error connecting health data:', error);
      throw error;
    }
  }
  
  async getUserHealthDataConnections(userId: number): Promise<HealthDataConnection[]> {
    try {
      return await db.select()
        .from(healthDataConnections)
        .where(eq(healthDataConnections.userId, userId));
    } catch (error) {
      console.error('Error getting user health data connections:', error);
      return [];
    }
  }
  
  // Quality metrics methods
  async getProviderQualityMetrics(providerId: number): Promise<QualityMetric[]> {
    try {
      return await db.select()
        .from(qualityMetrics)
        .where(eq(qualityMetrics.providerId, providerId));
    } catch (error) {
      console.error('Error getting provider quality metrics:', error);
      return [];
    }
  }
  
  // Sample data methods
  async loadSampleData(): Promise<void> {
    try {
      // First check if we already have sample data
      const existingProviders = await this.getAllProviders();
      if (existingProviders.length > 0) {
        console.log('Sample data already exists');
        return;
      }
      
      // Sample data for providers with enhanced fields
      const sampleProviders = [
        {
          name: "Dr. Sarah Johnson, MD",
          specialty: "Family Medicine",
          description: "Dr. Johnson is a board-certified family physician with over 15 years of experience treating patients of all ages.",
          location: "Hillside Medical Center",
          address: "123 Healthcare Ave",
          city: "Pittsburgh",
          state: "PA",
          zipCode: "15241",
          phone: "412-555-1234",
          email: "sjohnson@healthshare.com",
          profileImage: "https://randomuser.me/api/portraits/women/22.jpg",
          averageRating: 4.8,
          totalReviews: 125,
          inNetwork: true,
          videoVisits: true,
          sameDay: true,
          weekend: false,
          languages: ["English", "Spanish"],
          isTopRated: true,
          standoutFeatures: ["Same-day appointments", "Telehealth expert"],
          providerType: "primary",
          insuranceAccepted: ["Aetna", "UPMC Health Plan", "Highmark", "Medicare"],
          qualityRating: 4.7,
          hedisScore: 95.3,
          latitude: 40.4406,
          longitude: -79.9959,
          servicesOffered: ["Annual physical", "Preventative care", "Chronic disease management", "Mental health"],
          acceptsNewPatients: true,
          telehealth: true,
          experienceYears: 15
        },
        {
          name: "Dr. Michael Chen, MD",
          specialty: "Cardiology",
          description: "Dr. Chen is a cardiologist specializing in preventative cardiology and heart disease management.",
          location: "Heart Health Center",
          address: "456 Cardio Lane",
          city: "Pittsburgh",
          state: "PA",
          zipCode: "15237",
          phone: "412-555-6789",
          email: "mchen@healthshare.com",
          profileImage: "https://randomuser.me/api/portraits/men/35.jpg",
          averageRating: 4.9,
          totalReviews: 98,
          inNetwork: true,
          videoVisits: true,
          sameDay: false,
          weekend: true,
          languages: ["English", "Mandarin"],
          isTopRated: true,
          standoutFeatures: ["Heart disease specialist", "Advanced diagnostic testing"],
          providerType: "specialty",
          insuranceAccepted: ["Aetna", "UPMC Health Plan", "United Healthcare", "Medicare"],
          qualityRating: 4.9,
          hedisScore: 98.1,
          latitude: 40.4568,
          longitude: -80.0083,
          servicesOffered: ["Cardiac testing", "Heart disease management", "Preventative cardiology"],
          acceptsNewPatients: true,
          telehealth: true,
          experienceYears: 20
        },
        {
          name: "Dr. Emily Rodriguez, MD",
          specialty: "Pediatrics",
          description: "Dr. Rodriguez provides comprehensive pediatric care from newborns to adolescents.",
          location: "Sunshine Pediatrics",
          address: "789 Children's Way",
          city: "Pittsburgh",
          state: "PA",
          zipCode: "15213",
          phone: "412-555-2468",
          email: "erodriguez@healthshare.com",
          profileImage: "https://randomuser.me/api/portraits/women/41.jpg",
          averageRating: 4.7,
          totalReviews: 115,
          inNetwork: true,
          videoVisits: true,
          sameDay: true,
          weekend: true,
          languages: ["English", "Spanish"],
          isTopRated: true,
          standoutFeatures: ["Child-friendly environment", "Weekend hours"],
          providerType: "primary",
          insuranceAccepted: ["Aetna", "UPMC Health Plan", "Cigna", "Medicaid"],
          qualityRating: 4.6,
          hedisScore: 92.5,
          latitude: 40.4435,
          longitude: -79.9430,
          servicesOffered: ["Well-child visits", "Immunizations", "Developmental screenings", "Acute care"],
          acceptsNewPatients: true,
          telehealth: true,
          experienceYears: 12
        },
        {
          name: "Dr. James Wilson, MD",
          specialty: "Neurology",
          description: "Dr. Wilson specializes in treating neurological disorders including migraines, epilepsy, and stroke recovery.",
          location: "Brain & Spine Institute",
          address: "567 Neuron Blvd",
          city: "Pittsburgh",
          state: "PA",
          zipCode: "15224",
          phone: "412-555-3698",
          email: "jwilson@healthshare.com",
          profileImage: "https://randomuser.me/api/portraits/men/52.jpg",
          averageRating: 4.6,
          totalReviews: 87,
          inNetwork: true,
          videoVisits: true,
          sameDay: false,
          weekend: false,
          languages: ["English"],
          isTopRated: true,
          standoutFeatures: ["Advanced neurological testing", "Stroke recovery specialist"],
          providerType: "specialty",
          insuranceAccepted: ["Aetna", "UPMC Health Plan", "Blue Cross Blue Shield", "Medicare"],
          qualityRating: 4.5,
          hedisScore: 90.8,
          latitude: 40.4703,
          longitude: -79.9609,
          servicesOffered: ["Neurological assessments", "Headache treatment", "Seizure management", "Stroke recovery"],
          acceptsNewPatients: true,
          telehealth: true,
          experienceYears: 18
        },
        {
          name: "Dr. Lisa Patel, MD",
          specialty: "Psychiatry",
          description: "Dr. Patel focuses on mental health support including therapy and medication management for ADHD, depression, and anxiety.",
          location: "Mindful Psychiatry",
          address: "890 Wellness Lane",
          city: "Pittsburgh",
          state: "PA",
          zipCode: "15232",
          phone: "412-555-9012",
          email: "lpatel@healthshare.com",
          profileImage: "https://randomuser.me/api/portraits/women/65.jpg",
          averageRating: 4.9,
          totalReviews: 112,
          inNetwork: true,
          videoVisits: true,
          sameDay: false,
          weekend: false,
          languages: ["English", "Hindi"],
          isTopRated: true,
          standoutFeatures: ["Specialized in ADHD treatment", "Evening appointments"],
          providerType: "specialty",
          insuranceAccepted: ["Aetna", "UPMC Health Plan", "Cigna", "United Healthcare"],
          qualityRating: 4.8,
          hedisScore: 94.2,
          latitude: 40.4599,
          longitude: -79.9246,
          servicesOffered: ["ADHD evaluation", "Depression treatment", "Anxiety management", "Medication management"],
          acceptsNewPatients: true,
          telehealth: true,
          experienceYears: 14
        },
        {
          name: "Dr. Robert Jackson, MD",
          specialty: "Dermatology",
          description: "Dr. Jackson treats skin conditions including psoriasis, eczema, acne, and skin cancer screenings.",
          location: "Clear Skin Dermatology",
          address: "345 Dermal Drive",
          city: "Pittsburgh",
          state: "PA",
          zipCode: "15217",
          phone: "412-555-7890",
          email: "rjackson@healthshare.com",
          profileImage: "https://randomuser.me/api/portraits/men/67.jpg",
          averageRating: 4.7,
          totalReviews: 94,
          inNetwork: true,
          videoVisits: true,
          sameDay: false,
          weekend: false,
          languages: ["English"],
          isTopRated: true,
          standoutFeatures: ["Cosmetic dermatology", "Psoriasis specialist"],
          providerType: "specialty",
          insuranceAccepted: ["Aetna", "UPMC Health Plan", "Highmark", "Blue Cross Blue Shield"],
          qualityRating: 4.6,
          hedisScore: 91.5,
          latitude: 40.4382,
          longitude: -79.9294,
          servicesOffered: ["Skin cancer screening", "Psoriasis treatment", "Acne management", "Cosmetic procedures"],
          acceptsNewPatients: true,
          telehealth: true,
          experienceYears: 16
        }
      ];
      
      // Insert providers
      for (const providerData of sampleProviders) {
        await db.insert(providers).values(providerData);
      }
      
      // Sample data for insurance plans
      const sampleInsurancePlans = [
        {
          name: "Aetna Gold PPO",
          type: "PPO",
          provider: "Aetna",
          coverageLevel: "gold",
          description: "Comprehensive coverage with low deductibles and copays",
          website: "https://www.aetna.com"
        },
        {
          name: "UPMC Health Plan Silver",
          type: "HMO",
          provider: "UPMC Health Plan",
          coverageLevel: "silver",
          description: "Balanced coverage with reasonable deductibles and copays",
          website: "https://www.upmchealthplan.com"
        },
        {
          name: "Highmark Blue Shield Platinum",
          type: "PPO",
          provider: "Highmark",
          coverageLevel: "platinum",
          description: "Premium coverage with very low out-of-pocket costs",
          website: "https://www.highmark.com"
        },
        {
          name: "Medicare Advantage Plus",
          type: "Medicare",
          provider: "Medicare",
          coverageLevel: "gold",
          description: "Enhanced Medicare coverage with additional benefits",
          website: "https://www.medicare.gov"
        },
        {
          name: "Cigna Bronze HSA",
          type: "HDHP",
          provider: "Cigna",
          coverageLevel: "bronze",
          description: "High-deductible plan with health savings account option",
          website: "https://www.cigna.com"
        }
      ];
      
      // Insert insurance plans
      for (const planData of sampleInsurancePlans) {
        await db.insert(insurancePlans).values(planData);
      }
      
      // Sample quality metrics
      const sampleQualityMetrics = [
        {
          providerId: 1,
          metricName: "Preventive Care",
          score: 95.2,
          nationalAverage: 82.5,
          description: "Percentage of patients receiving appropriate preventive care",
          source: "HEDIS",
          year: 2023
        },
        {
          providerId: 1,
          metricName: "Patient Satisfaction",
          score: 4.8,
          nationalAverage: 4.1,
          description: "Overall patient satisfaction rating",
          source: "Patient Surveys",
          year: 2023
        },
        {
          providerId: 2,
          metricName: "Heart Disease Management",
          score: 98.3,
          nationalAverage: 85.7,
          description: "Percentage of heart disease patients with well-controlled condition",
          source: "HEDIS",
          year: 2023
        },
        {
          providerId: 3,
          metricName: "Vaccination Rate",
          score: 96.8,
          nationalAverage: 91.2,
          description: "Percentage of pediatric patients with up-to-date vaccinations",
          source: "CDC",
          year: 2023
        }
      ];
      
      // Insert quality metrics
      for (const metricData of sampleQualityMetrics) {
        await db.insert(qualityMetrics).values(metricData);
      }
      
      console.log('Sample data loaded successfully');
    } catch (error) {
      console.error('Error loading sample data:', error);
      throw error;
    }
  }
}

export const storage = new DatabaseStorage();