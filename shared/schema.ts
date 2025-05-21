import { pgTable, text, serial, integer, boolean, timestamp, doublePrecision } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  email: text("email").notNull().unique(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  phone: text("phone"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zipCode: text("zip_code"),
  profileImage: text("profile_image"),
  dateJoined: timestamp("date_joined").defaultNow(),
});

export const providers = pgTable("providers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  specialty: text("specialty").notNull(),
  description: text("description").notNull(),
  location: text("location").notNull(),
  address: text("address").notNull(),
  city: text("city").notNull(),
  state: text("state").notNull(),
  zipCode: text("zip_code").notNull(),
  phone: text("phone").notNull(),
  email: text("email").notNull(),
  profileImage: text("profile_image"),
  averageRating: doublePrecision("average_rating"),
  totalReviews: integer("total_reviews").default(0),
  inNetwork: boolean("in_network").default(true),
  videoVisits: boolean("video_visits").default(false),
  sameDay: boolean("same_day").default(false),
  weekend: boolean("weekend").default(false),
  languages: text("languages").array(),
  isTopRated: boolean("is_top_rated").default(false),
  standoutFeatures: text("standout_features").array(),
  // New fields for enhanced features
  providerType: text("provider_type").default("primary"), // primary, specialty, urgent, emergency, complex, other
  insuranceAccepted: text("insurance_accepted").array(),
  qualityRating: doublePrecision("quality_rating"),
  hedisScore: doublePrecision("hedis_score"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  servicesOffered: text("services_offered").array(),
  acceptsNewPatients: boolean("accepts_new_patients").default(true),
  telehealth: boolean("telehealth").default(false),
  experienceYears: integer("experience_years"),
});

export const services = pgTable("services", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id").notNull().references(() => providers.id),
  name: text("name").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  price: doublePrecision("price").notNull(),
  avgMarketPrice: doublePrecision("avg_market_price").notNull(),
  duration: integer("duration"),
});

export const reviews = pgTable("reviews", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id").notNull().references(() => providers.id),
  userId: integer("user_id").notNull().references(() => users.id),
  rating: integer("rating").notNull(),
  comment: text("comment"),
  dateCreated: timestamp("date_created").defaultNow(),
});

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  providerId: integer("provider_id").notNull().references(() => providers.id),
  serviceId: integer("service_id").notNull().references(() => services.id),
  date: timestamp("date").notNull(),
  status: text("status").notNull(),
  paymentStatus: text("payment_status").notNull(),
  paymentAmount: doublePrecision("payment_amount").notNull(),
});

export const resources = pgTable("resources", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  content: text("content").notNull(),
  category: text("category").notNull(),
  imagePath: text("image_path"),
});

// New table for insurance plans
export const insurancePlans = pgTable("insurance_plans", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").notNull(), // HMO, PPO, EPO, etc.
  provider: text("provider").notNull(), // Insurance company
  coverageLevel: text("coverage_level").notNull(), // bronze, silver, gold, platinum
  description: text("description"),
  website: text("website"),
});

// New table for user health data connections
export const healthDataConnections = pgTable("health_data_connections", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  source: text("source").notNull(), // Apple Health, Fitbit, Epic, etc.
  sourceId: text("source_id").notNull(),
  lastSynced: timestamp("last_synced").defaultNow(),
  active: boolean("active").default(true),
});

// New table for quality metrics
export const qualityMetrics = pgTable("quality_metrics", {
  id: serial("id").primaryKey(),
  providerId: integer("provider_id").notNull().references(() => providers.id),
  metricName: text("metric_name").notNull(),
  score: doublePrecision("score"),
  nationalAverage: doublePrecision("national_average"),
  description: text("description"),
  source: text("source"),
  year: integer("year"),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, dateJoined: true });
export const insertProviderSchema = createInsertSchema(providers).omit({ id: true, averageRating: true, totalReviews: true });
export const insertServiceSchema = createInsertSchema(services).omit({ id: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, dateCreated: true });
export const insertAppointmentSchema = createInsertSchema(appointments).omit({ id: true });
export const insertResourceSchema = createInsertSchema(resources).omit({ id: true });
export const insertInsurancePlanSchema = createInsertSchema(insurancePlans).omit({ id: true });
export const insertHealthDataConnectionSchema = createInsertSchema(healthDataConnections).omit({ id: true, lastSynced: true });
export const insertQualityMetricSchema = createInsertSchema(qualityMetrics).omit({ id: true });

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertProvider = z.infer<typeof insertProviderSchema>;
export type Provider = typeof providers.$inferSelect;

export type InsertService = z.infer<typeof insertServiceSchema>;
export type Service = typeof services.$inferSelect;

export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Review = typeof reviews.$inferSelect;

export type InsertAppointment = z.infer<typeof insertAppointmentSchema>;
export type Appointment = typeof appointments.$inferSelect;

export type InsertResource = z.infer<typeof insertResourceSchema>;
export type Resource = typeof resources.$inferSelect;

export type InsertInsurancePlan = z.infer<typeof insertInsurancePlanSchema>;
export type InsurancePlan = typeof insurancePlans.$inferSelect;

export type InsertHealthDataConnection = z.infer<typeof insertHealthDataConnectionSchema>;
export type HealthDataConnection = typeof healthDataConnections.$inferSelect;

export type InsertQualityMetric = z.infer<typeof insertQualityMetricSchema>;
export type QualityMetric = typeof qualityMetrics.$inferSelect;

// Login schema
export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export type LoginUser = z.infer<typeof loginSchema>;
