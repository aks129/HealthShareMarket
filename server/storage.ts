import { 
  users, type User, type InsertUser,
  providers, type Provider, type InsertProvider,
  services, type Service, type InsertService,
  reviews, type Review, type InsertReview,
  appointments, type Appointment, type InsertAppointment,
  resources, type Resource, type InsertResource
} from "@shared/schema";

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

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private providers: Map<number, Provider>;
  private services: Map<number, Service>;
  private reviews: Map<number, Review>;
  private appointments: Map<number, Appointment>;
  private resources: Map<number, Resource>;
  private currentUserId: number;
  private currentProviderId: number;
  private currentServiceId: number;
  private currentReviewId: number;
  private currentAppointmentId: number;
  private currentResourceId: number;

  constructor() {
    this.users = new Map();
    this.providers = new Map();
    this.services = new Map();
    this.reviews = new Map();
    this.appointments = new Map();
    this.resources = new Map();
    this.currentUserId = 1;
    this.currentProviderId = 1;
    this.currentServiceId = 1;
    this.currentReviewId = 1;
    this.currentAppointmentId = 1;
    this.currentResourceId = 1;
    
    this.seedData();
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const dateJoined = new Date();
    const user: User = { ...insertUser, id, dateJoined };
    this.users.set(id, user);
    return user;
  }

  async authenticateUser(email: string, password: string): Promise<User | undefined> {
    const user = await this.getUserByEmail(email);
    if (user && user.password === password) {
      return user;
    }
    return undefined;
  }

  // Provider methods
  async getAllProviders(): Promise<Provider[]> {
    return Array.from(this.providers.values());
  }

  async getProvider(id: number): Promise<Provider | undefined> {
    return this.providers.get(id);
  }

  async searchProviders(params: {service?: string, location?: string, specialty?: string}): Promise<Provider[]> {
    let filteredProviders = Array.from(this.providers.values());
    
    if (params.specialty) {
      filteredProviders = filteredProviders.filter(
        provider => provider.specialty.toLowerCase().includes(params.specialty!.toLowerCase())
      );
    }
    
    if (params.location) {
      filteredProviders = filteredProviders.filter(
        provider => {
          const locationLower = params.location!.toLowerCase();
          return (
            provider.city.toLowerCase().includes(locationLower) ||
            provider.state.toLowerCase().includes(locationLower) ||
            provider.zipCode.includes(params.location!)
          );
        }
      );
    }
    
    if (params.service) {
      const providerIdsWithService = Array.from(this.services.values())
        .filter(service => service.name.toLowerCase().includes(params.service!.toLowerCase()))
        .map(service => service.providerId);
      
      filteredProviders = filteredProviders.filter(
        provider => providerIdsWithService.includes(provider.id)
      );
    }
    
    return filteredProviders;
  }

  // Service methods
  async getAllServices(): Promise<Service[]> {
    return Array.from(this.services.values());
  }

  async getService(id: number): Promise<Service | undefined> {
    return this.services.get(id);
  }

  async getServicesByProvider(providerId: number): Promise<Service[]> {
    return Array.from(this.services.values()).filter(
      service => service.providerId === providerId
    );
  }

  async getServiceCategories(): Promise<string[]> {
    const categories = new Set<string>();
    Array.from(this.services.values()).forEach(service => {
      categories.add(service.category);
    });
    return Array.from(categories);
  }

  // Review methods
  async getAllReviews(): Promise<Review[]> {
    return Array.from(this.reviews.values());
  }

  async getReview(id: number): Promise<Review | undefined> {
    return this.reviews.get(id);
  }

  async getReviewsByProvider(providerId: number): Promise<Review[]> {
    return Array.from(this.reviews.values()).filter(
      review => review.providerId === providerId
    );
  }

  async createReview(insertReview: InsertReview): Promise<Review> {
    const id = this.currentReviewId++;
    const dateCreated = new Date();
    const review: Review = { ...insertReview, id, dateCreated };
    this.reviews.set(id, review);
    
    // Update provider average rating
    const provider = await this.getProvider(review.providerId);
    if (provider) {
      const providerReviews = await this.getReviewsByProvider(provider.id);
      const totalRating = providerReviews.reduce((sum, review) => sum + review.rating, 0);
      const averageRating = totalRating / providerReviews.length;
      
      const updatedProvider: Provider = {
        ...provider,
        averageRating,
        totalReviews: providerReviews.length
      };
      
      this.providers.set(provider.id, updatedProvider);
    }
    
    return review;
  }

  // Appointment methods
  async createAppointment(insertAppointment: InsertAppointment): Promise<Appointment> {
    const id = this.currentAppointmentId++;
    const appointment: Appointment = { ...insertAppointment, id };
    this.appointments.set(id, appointment);
    return appointment;
  }

  async getAppointmentsByUser(userId: number): Promise<Appointment[]> {
    return Array.from(this.appointments.values()).filter(
      appointment => appointment.userId === userId
    );
  }

  // Resource methods
  async getAllResources(): Promise<Resource[]> {
    return Array.from(this.resources.values());
  }

  async getResource(id: number): Promise<Resource | undefined> {
    return this.resources.get(id);
  }

  // Specialty methods
  async getAllSpecialties(): Promise<string[]> {
    const specialties = new Set<string>();
    Array.from(this.providers.values()).forEach(provider => {
      specialties.add(provider.specialty);
    });
    return Array.from(specialties);
  }

  // Seed data for demonstration
  private seedData() {
    // Seed providers
    const provider1: Provider = {
      id: this.currentProviderId++,
      name: "Dr. Sarah Johnson, MD",
      specialty: "Family Medicine",
      description: "Dr. Johnson specializes in preventative care, chronic disease management, and women's health. With over 15 years of experience, she takes a holistic approach to patient care.",
      location: "San Francisco, CA",
      address: "123 Healthcare Ave",
      city: "San Francisco",
      state: "CA",
      zipCode: "94107",
      phone: "415-555-1234",
      email: "sjohnson@healthshare.com",
      profileImage: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2",
      averageRating: 4.5,
      totalReviews: 28,
      inNetwork: true,
      videoVisits: true,
      sameDay: false,
      weekend: false,
      languages: ["English", "Spanish"]
    };
    
    const provider2: Provider = {
      id: this.currentProviderId++,
      name: "Dr. Michael Roberts, MD",
      specialty: "Cardiology",
      description: "Board-certified cardiologist specializing in heart disease prevention, cardiac imaging, and interventional procedures. Dr. Roberts is known for his patient-centered approach.",
      location: "Chicago, IL",
      address: "456 Medical Center Blvd",
      city: "Chicago",
      state: "IL",
      zipCode: "60611",
      phone: "312-555-7890",
      email: "mroberts@healthshare.com",
      profileImage: "https://images.unsplash.com/photo-1537368910025-700350fe46c7",
      averageRating: 5.0,
      totalReviews: 42,
      inNetwork: true,
      videoVisits: false,
      sameDay: true,
      weekend: false,
      languages: ["English"]
    };
    
    const provider3: Provider = {
      id: this.currentProviderId++,
      name: "Dr. Lisa Chen, MD",
      specialty: "Pediatrics",
      description: "Compassionate pediatrician providing comprehensive care for children from newborns to adolescents. Dr. Chen focuses on developmental milestones, nutrition, and preventative care.",
      location: "Boston, MA",
      address: "789 Children's Way",
      city: "Boston",
      state: "MA",
      zipCode: "02115",
      phone: "617-555-4321",
      email: "lchen@healthshare.com",
      profileImage: "https://images.unsplash.com/photo-1594824476967-48c8b964273f",
      averageRating: 4.0,
      totalReviews: 35,
      inNetwork: true,
      videoVisits: true,
      sameDay: false,
      weekend: true,
      languages: ["English", "Mandarin"]
    };
    
    this.providers.set(provider1.id, provider1);
    this.providers.set(provider2.id, provider2);
    this.providers.set(provider3.id, provider3);
    
    // Seed services
    const service1: Service = {
      id: this.currentServiceId++,
      providerId: provider1.id,
      name: "Annual Physical Exam",
      description: "Comprehensive health assessment",
      category: "Preventive Care",
      price: 99,
      avgMarketPrice: 150,
      duration: 60
    };
    
    const service2: Service = {
      id: this.currentServiceId++,
      providerId: provider1.id,
      name: "Well Woman Exam",
      description: "Gynecological checkup",
      category: "Preventive Care",
      price: 129,
      avgMarketPrice: 200,
      duration: 45
    };
    
    const service3: Service = {
      id: this.currentServiceId++,
      providerId: provider1.id,
      name: "Flu Shot",
      description: "Seasonal influenza vaccination",
      category: "Preventive Care",
      price: 19,
      avgMarketPrice: 40,
      duration: 15
    };
    
    const service4: Service = {
      id: this.currentServiceId++,
      providerId: provider2.id,
      name: "Cardiac Consultation",
      description: "Initial heart health evaluation",
      category: "Diagnostic",
      price: 200,
      avgMarketPrice: 275,
      duration: 60
    };
    
    const service5: Service = {
      id: this.currentServiceId++,
      providerId: provider2.id,
      name: "Echocardiogram",
      description: "Ultrasound of the heart",
      category: "Diagnostic Tests",
      price: 350,
      avgMarketPrice: 500,
      duration: 45
    };
    
    const service6: Service = {
      id: this.currentServiceId++,
      providerId: provider3.id,
      name: "Well Child Visit",
      description: "Comprehensive pediatric checkup",
      category: "Preventive Care",
      price: 120,
      avgMarketPrice: 180,
      duration: 30
    };
    
    const service7: Service = {
      id: this.currentServiceId++,
      providerId: provider3.id,
      name: "Child Immunizations",
      description: "Standard childhood vaccines",
      category: "Preventive Care",
      price: 85,
      avgMarketPrice: 120,
      duration: 20
    };
    
    const service8: Service = {
      id: this.currentServiceId++,
      providerId: provider1.id,
      name: "Complete Blood Count (CBC)",
      description: "Basic blood screening test",
      category: "Diagnostic Tests",
      price: 35,
      avgMarketPrice: 65,
      duration: 15
    };
    
    const service9: Service = {
      id: this.currentServiceId++,
      providerId: provider2.id,
      name: "Colonoscopy",
      description: "Diagnostic endoscopic procedure",
      category: "Procedures",
      price: 1200,
      avgMarketPrice: 2250,
      duration: 90
    };
    
    this.services.set(service1.id, service1);
    this.services.set(service2.id, service2);
    this.services.set(service3.id, service3);
    this.services.set(service4.id, service4);
    this.services.set(service5.id, service5);
    this.services.set(service6.id, service6);
    this.services.set(service7.id, service7);
    this.services.set(service8.id, service8);
    this.services.set(service9.id, service9);
    
    // Seed resources
    const resource1: Resource = {
      id: this.currentResourceId++,
      title: "Understanding Health Insurance",
      description: "Learn about different insurance plans, coverage options, and how to maximize your benefits.",
      content: "Health insurance is a crucial component of healthcare...",
      category: "Insurance",
      imagePath: "https://images.unsplash.com/photo-1576091160550-2173dba999ef"
    };
    
    const resource2: Resource = {
      id: this.currentResourceId++,
      title: "Preventive Care Guidelines",
      description: "Stay healthy with recommended screenings and vaccinations by age, gender, and risk factors.",
      content: "Preventive care is the foundation of maintaining good health...",
      category: "Wellness",
      imagePath: "https://images.unsplash.com/photo-1586773860418-d37222d8fce3"
    };
    
    const resource3: Resource = {
      id: this.currentResourceId++,
      title: "How to Compare Healthcare Costs",
      description: "Tips for evaluating healthcare prices and understanding what you're really paying for.",
      content: "Healthcare pricing can be confusing, but with the right approach...",
      category: "Financial",
      imagePath: "https://images.unsplash.com/photo-1666214280391-8ff5bd3c0bf0"
    };
    
    this.resources.set(resource1.id, resource1);
    this.resources.set(resource2.id, resource2);
    this.resources.set(resource3.id, resource3);
  }
}

export const storage = new MemStorage();
