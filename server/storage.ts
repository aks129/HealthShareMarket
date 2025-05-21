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

  async searchProviders(params: {service?: string, location?: string, specialty?: string}): Promise<Provider[]> {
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
        
        return true;
      });
    } catch (error) {
      console.error('Provider search error:', error);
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
      const specialties = [...new Set(allProviders.map(provider => provider.specialty))];
      return specialties;
    } catch (error) {
      console.error('Error getting specialties:', error);
      return [];
    }
  }
}

export const storage = new DatabaseStorage();