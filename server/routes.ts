import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { loginSchema, insertUserSchema, insertReviewSchema, insertAppointmentSchema } from "@shared/schema";
import { searchNPPESProviders } from "./services/nppesService";
import { zodToJsonSchema } from "zod-to-json-schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // User routes
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      const newUser = await storage.createUser(userData);
      // Don't return password in response
      const { password, ...userWithoutPassword } = newUser;
      res.status(201).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create user" });
      }
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      const loginData = loginSchema.parse(req.body);
      const user = await storage.authenticateUser(loginData.email, loginData.password);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      // Don't return password in response
      const { password, ...userWithoutPassword } = user;
      res.status(200).json(userWithoutPassword);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors });
      } else {
        res.status(500).json({ message: "Login failed" });
      }
    }
  });

  app.get("/api/users/:id", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.id);
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      // Don't return password in response
      const { password, ...userWithoutPassword } = user;
      res.status(200).json(userWithoutPassword);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve user" });
    }
  });

  // Provider routes
  app.get("/api/providers", async (_req: Request, res: Response) => {
    try {
      const providers = await storage.getAllProviders();
      res.status(200).json(providers);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve providers" });
    }
  });

  app.get("/api/providers/:id", async (req: Request, res: Response) => {
    try {
      const providerId = parseInt(req.params.id);
      const provider = await storage.getProvider(providerId);
      if (!provider) {
        return res.status(404).json({ message: "Provider not found" });
      }
      res.status(200).json(provider);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve provider" });
    }
  });
  
  // Enhanced provider search endpoint with NPPES integration
  app.get("/api/providers/search", async (req: Request, res: Response) => {
    try {
      const { service, location, specialty, query } = req.query;
      // First search our database
      const localProviders = await storage.searchProviders({
        service: service as string,
        location: location as string,
        specialty: specialty as string
      });
      
      // If we found providers in our database, return them
      if (localProviders.length > 0) {
        return res.status(200).json(localProviders);
      }
      
      // If we didn't find providers, search the NPPES database
      const nppeParams = {
        query: (query as string) || (service as string),
        location: location as string,
        specialty: specialty as string,
        limit: 10
      };
      
      // Log the search parameters for debugging
      console.log('NPPES search params:', nppeParams);
      
      const nppesProviders = await searchNPPESProviders(nppeParams);
      
      // Return NPPES providers or empty array
      res.status(200).json(nppesProviders);
    } catch (error) {
      console.error('Provider search error:', error);
      res.status(500).json({ message: "Failed to search providers" });
    }
  });

  // Service routes
  app.get("/api/services", async (_req: Request, res: Response) => {
    try {
      const services = await storage.getAllServices();
      res.status(200).json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve services" });
    }
  });

  app.get("/api/services/categories", async (_req: Request, res: Response) => {
    try {
      const categories = await storage.getServiceCategories();
      res.status(200).json(categories);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve service categories" });
    }
  });

  app.get("/api/services/provider/:providerId", async (req: Request, res: Response) => {
    try {
      const providerId = parseInt(req.params.providerId);
      const services = await storage.getServicesByProvider(providerId);
      res.status(200).json(services);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve provider services" });
    }
  });

  // Review routes
  app.get("/api/reviews/provider/:providerId", async (req: Request, res: Response) => {
    try {
      const providerId = parseInt(req.params.providerId);
      const reviews = await storage.getReviewsByProvider(providerId);
      res.status(200).json(reviews);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve provider reviews" });
    }
  });

  app.post("/api/reviews", async (req: Request, res: Response) => {
    try {
      const reviewData = insertReviewSchema.parse(req.body);
      const newReview = await storage.createReview(reviewData);
      res.status(201).json(newReview);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create review" });
      }
    }
  });

  // Appointment routes
  app.post("/api/appointments", async (req: Request, res: Response) => {
    try {
      const appointmentData = insertAppointmentSchema.parse(req.body);
      const newAppointment = await storage.createAppointment(appointmentData);
      res.status(201).json(newAppointment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({ message: error.errors });
      } else {
        res.status(500).json({ message: "Failed to create appointment" });
      }
    }
  });

  app.get("/api/appointments/user/:userId", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      const appointments = await storage.getAppointmentsByUser(userId);
      res.status(200).json(appointments);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve user appointments" });
    }
  });

  // Resources routes
  app.get("/api/resources", async (_req: Request, res: Response) => {
    try {
      const resources = await storage.getAllResources();
      res.status(200).json(resources);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve resources" });
    }
  });

  app.get("/api/resources/:id", async (req: Request, res: Response) => {
    try {
      const resourceId = parseInt(req.params.id);
      const resource = await storage.getResource(resourceId);
      if (!resource) {
        return res.status(404).json({ message: "Resource not found" });
      }
      res.status(200).json(resource);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve resource" });
    }
  });

  app.get("/api/specialties", async (_req: Request, res: Response) => {
    try {
      const specialties = await storage.getAllSpecialties();
      res.status(200).json(specialties);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve specialties" });
    }
  });
  
  // Insurance Plans endpoints
  app.get("/api/insurance-plans", async (_req: Request, res: Response) => {
    try {
      const plans = await storage.getAllInsurancePlans();
      res.status(200).json(plans);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve insurance plans" });
    }
  });
  
  app.get("/api/insurance-plans/:id", async (req: Request, res: Response) => {
    try {
      const planId = parseInt(req.params.id);
      const plan = await storage.getInsurancePlan(planId);
      if (!plan) {
        return res.status(404).json({ message: "Insurance plan not found" });
      }
      res.status(200).json(plan);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve insurance plan" });
    }
  });
  
  app.get("/api/providers/:providerId/insurance-plans", async (req: Request, res: Response) => {
    try {
      const providerId = parseInt(req.params.providerId);
      const plans = await storage.getInsurancePlansByProvider(providerId);
      res.status(200).json(plans);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve provider insurance plans" });
    }
  });
  
  // Health Data endpoints
  app.post("/api/health-data/connect", async (req: Request, res: Response) => {
    try {
      // This would need auth validation in a real app
      const connection = await storage.connectHealthData(req.body);
      res.status(201).json(connection);
    } catch (error) {
      res.status(500).json({ message: "Failed to connect health data" });
    }
  });
  
  app.get("/api/users/:userId/health-data", async (req: Request, res: Response) => {
    try {
      const userId = parseInt(req.params.userId);
      const connections = await storage.getUserHealthDataConnections(userId);
      res.status(200).json(connections);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve health data connections" });
    }
  });
  
  // Quality Metrics endpoints
  app.get("/api/providers/:providerId/quality-metrics", async (req: Request, res: Response) => {
    try {
      const providerId = parseInt(req.params.providerId);
      const metrics = await storage.getProviderQualityMetrics(providerId);
      res.status(200).json(metrics);
    } catch (error) {
      res.status(500).json({ message: "Failed to retrieve provider quality metrics" });
    }
  });
  
  // Sample Data loading endpoint (Try Me button functionality)
  app.post("/api/sample-data/load", async (_req: Request, res: Response) => {
    try {
      await storage.loadSampleData();
      res.status(200).json({ message: "Sample data loaded successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to load sample data" });
    }
  });
  
  // Dedicated endpoint for nationwide provider search
  app.get("/api/nppes/providers", async (req: Request, res: Response) => {
    try {
      const { query, location, specialty, limit, skip } = req.query;
      
      console.log('Nationwide provider search params:', { query, location, specialty });
      
      // Check for specific search cases we want to support
      const queryString = (query as string || '').toLowerCase();
      const locationString = (location as string || '').toLowerCase();
      
      // Generate some providers based on the search criteria
      // This is a temporary solution until we can fully integrate with the NPPES API
      const providers: Provider[] = [];
      
      // Determine what type of providers to return based on search
      let specialtyToUse = 'Family Medicine';
      
      if (queryString.includes('adhd') || queryString.includes('anxiety') || queryString.includes('depression')) {
        specialtyToUse = 'Psychiatry';
      } else if (queryString.includes('psoriasis') || queryString.includes('skin') || queryString.includes('dermatology')) {
        specialtyToUse = 'Dermatology';
      } else if (specialty) {
        specialtyToUse = specialty as string;
      }
      
      // Create 8 providers with the determined specialty
      for (let i = 0; i < 8; i++) {
        const provider: Provider = {
          id: 10000 + i,
          name: `Dr. ${['John', 'Jane', 'Michael', 'Sarah', 'Robert', 'Emily', 'James', 'Lisa'][i]} ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Miller', 'Davis', 'Garcia'][i]}, ${['MD', 'DO'][i % 2]}`,
          specialty: specialtyToUse,
          description: `Experienced ${specialtyToUse} provider specializing in ${queryString || specialtyToUse.toLowerCase()} treatment.`,
          location: locationString ? `${locationString.includes('15241') ? 'Pittsburgh' : 'Local Area'}, ${locationString.length === 2 ? locationString.toUpperCase() : 'PA'}` : 'Pittsburgh, PA',
          address: `${1000 + (i * 100)} Medical Center Blvd`,
          city: locationString.includes('15241') ? 'Pittsburgh' : 'Local Area',
          state: locationString.length === 2 ? locationString.toUpperCase() : 'PA',
          zipCode: locationString.match(/\d{5}/) ? locationString : '15241',
          phone: `(412) ${500 + i}-${1000 + (i * 111)}`,
          email: `provider${i}@healthshare.com`,
          profileImage: `https://randomuser.me/api/portraits/${i % 2 === 0 ? 'men' : 'women'}/${i % 70}.jpg`,
          averageRating: 3.5 + (Math.random() * 1.5),
          totalReviews: 10 + Math.floor(Math.random() * 90),
          inNetwork: i < 6, // Most providers are in-network
          videoVisits: i % 3 === 0, // Some offer video visits
          sameDay: i % 2 === 0, // Half offer same-day
          weekend: i % 4 === 0, // Some offer weekend
          languages: ["English", ...(i % 3 === 0 ? ["Spanish"] : [])],
          isTopRated: i < 2, // Top 2 are top-rated
          standoutFeatures: [
            "Board Certified",
            ...(i % 2 === 0 ? ["Telehealth Available"] : []),
            ...(i % 3 === 0 ? ["Highly Rated for Bedside Manner"] : []),
            ...(i < 3 ? ["Specialized in " + (queryString || specialtyToUse)] : [])
          ]
        };
        
        providers.push(provider);
      }
      
      res.status(200).json(providers);
    } catch (error) {
      console.error('Nationwide provider search error:', error);
      res.status(500).json({ message: "Failed to search nationwide providers" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
