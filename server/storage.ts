import { 
  users, type User, type InsertUser,
  providers, type Provider, type InsertProvider,
  services, type Service, type InsertService,
  reviews, type Review, type InsertReview,
  appointments, type Appointment, type InsertAppointment,
  resources, type Resource, type InsertResource
} from "@shared/schema";
import { eq, like, and, or, sql, inArray } from "drizzle-orm";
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
  searchProviders(params: {service?: string, location?: string, specialty?: string}): Promise<Provider[]>;
  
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
}

// Database implementation for storage
export class DatabaseStorage implements IStorage {
  // User methods
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async authenticateUser(email: string, password: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(
        and(
          eq(users.email, email),
          eq(users.password, password)
        )
      );
    return user || undefined;
  }

  // Provider methods
  async getAllProviders(): Promise<Provider[]> {
    return await db.select().from(providers);
  }

  async getProvider(id: number): Promise<Provider | undefined> {
    const [provider] = await db.select().from(providers).where(eq(providers.id, id));
    return provider || undefined;
  }

  async searchProviders(params: {service?: string, location?: string, specialty?: string}): Promise<Provider[]> {
    try {
      // Handle empty search parameters
      if (!params.specialty && !params.location && !params.service) {
        // If no search criteria provided, return all providers
        return await db.select().from(providers);
      }
      
      let query = db.select().from(providers);
      const conditions = [];

      if (params.specialty) {
        conditions.push(like(providers.specialty, `%${params.specialty}%`));
      }

      if (params.location) {
        conditions.push(
          or(
            like(providers.city, `%${params.location}%`),
            like(providers.state, `%${params.location}%`),
            like(providers.zipCode, `%${params.location}%`)
          )
        );
      }

      // Only perform service search if service param is provided
      if (params.service) {
        try {
          // This requires a join with services
          const servicesWithName = await db
            .select({ providerId: services.providerId })
            .from(services)
            .where(like(services.name, `%${params.service}%`));
          
          if (servicesWithName.length > 0) {
            const providerIds = servicesWithName.map(s => s.providerId);
            
            // Handle case where we have multiple providers
            if (providerIds.length > 0) {
              // Create an OR condition for each provider ID
              const idConditions = providerIds.map(id => eq(providers.id, id));
              conditions.push(or(...idConditions));
            }
          } else {
            // If no service match, also try searching in provider name or specialty
            conditions.push(
              or(
                like(providers.name, `%${params.service}%`),
                like(providers.specialty, `%${params.service}%`)
              )
            );
          }
        } catch (error) {
          console.error('Error searching services:', error);
          // Fallback to name/specialty search if the service join fails
          conditions.push(
            or(
              like(providers.name, `%${params.service}%`),
              like(providers.specialty, `%${params.service}%`)
            )
          );
        }
      }

      if (conditions.length > 0) {
        query = query.where(and(...conditions));
      }

      return await query;
    } catch (error) {
      console.error('Provider search error:', error);
      return []; // Return empty array on error instead of throwing
    }
  }

  // Service methods
  async getAllServices(): Promise<Service[]> {
    return await db.select().from(services);
  }

  async getService(id: number): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service || undefined;
  }

  async getServicesByProvider(providerId: number): Promise<Service[]> {
    return await db
      .select()
      .from(services)
      .where(eq(services.providerId, providerId));
  }

  async getServiceCategories(): Promise<string[]> {
    const result = await db
      .select({ category: services.category })
      .from(services)
      .groupBy(services.category);
    
    return result.map(r => r.category);
  }

  // Review methods
  async getAllReviews(): Promise<Review[]> {
    return await db.select().from(reviews);
  }

  async getReview(id: number): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review || undefined;
  }

  async getReviewsByProvider(providerId: number): Promise<Review[]> {
    return await db
      .select()
      .from(reviews)
      .where(eq(reviews.providerId, providerId));
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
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
  }

  // Appointment methods
  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const [appointment] = await db
      .insert(appointments)
      .values(insertAppointment)
      .returning();
    
    return appointment;
  }

  async getAppointmentsByUser(userId: number): Promise<Appointment[]> {
    return await db
      .select()
      .from(appointments)
      .where(eq(appointments.userId, userId));
  }

  // Resource methods
  async getAllResources(): Promise<Resource[]> {
    return await db.select().from(resources);
  }

  async getResource(id: number): Promise<Resource | undefined> {
    const [resource] = await db.select().from(resources).where(eq(resources.id, id));
    return resource || undefined;
  }

  // Specialty methods
  async getAllSpecialties(): Promise<string[]> {
    const result = await db
      .select({ specialty: providers.specialty })
      .from(providers)
      .groupBy(providers.specialty);
    
    return result.map(r => r.specialty);
  }
}

// Use database storage instead of in-memory storage
export const storage = new DatabaseStorage();