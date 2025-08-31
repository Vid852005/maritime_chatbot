import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  role: text("role").notNull().default("user"),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  message: text("message").notNull(),
  response: text("response"),
  messageType: text("message_type").notNull().default("text"), // text, voice, document
  timestamp: timestamp("timestamp").defaultNow(),
  metadata: jsonb("metadata"), // Additional data like voice transcription, document analysis results
});

export const vessels = pgTable("vessels", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  mmsi: text("mmsi").notNull().unique(),
  vesselName: text("vessel_name"),
  vesselType: text("vessel_type"),
  length: integer("length"),
  width: integer("width"),
  draught: real("draught"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  speed: real("speed"),
  course: real("course"),
  heading: integer("heading"),
  status: text("status"),
  destination: text("destination"),
  eta: timestamp("eta"),
  lastUpdate: timestamp("last_update").defaultNow(),
});

export const voyagePlans = pgTable("voyage_plans", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  origin: text("origin").notNull(),
  destination: text("destination").notNull(),
  vesselType: text("vessel_type").notNull(),
  routeType: text("route_type").notNull(), // suez, cape, panama
  distance: real("distance"),
  estimatedDays: integer("estimated_days"),
  bunkerCost: real("bunker_cost"),
  tce: real("tce"),
  weatherRisk: text("weather_risk"),
  createdAt: timestamp("created_at").defaultNow(),
  routeData: jsonb("route_data"), // Waypoints and detailed route information
});

export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id),
  fileName: text("file_name").notNull(),
  fileType: text("file_type").notNull(),
  fileSize: integer("file_size"),
  analysis: jsonb("analysis"), // AI analysis results
  uploadedAt: timestamp("uploaded_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  role: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).pick({
  userId: true,
  message: true,
  messageType: true,
  metadata: true,
});

export const insertVesselSchema = createInsertSchema(vessels).omit({
  id: true,
  lastUpdate: true,
});

export const insertVoyagePlanSchema = createInsertSchema(voyagePlans).pick({
  userId: true,
  origin: true,
  destination: true,
  vesselType: true,
  routeType: true,
});

export const insertDocumentSchema = createInsertSchema(documents).pick({
  userId: true,
  fileName: true,
  fileType: true,
  fileSize: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

export type InsertVessel = z.infer<typeof insertVesselSchema>;
export type Vessel = typeof vessels.$inferSelect;

export type InsertVoyagePlan = z.infer<typeof insertVoyagePlanSchema>;
export type VoyagePlan = typeof voyagePlans.$inferSelect;

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

// Weather and AIS data types (no database storage, API responses only)
export interface WeatherData {
  location: string;
  temperature: number;
  windSpeed: number;
  windDirection: number;
  waveHeight: number;
  visibility: number;
  condition: string;
  forecast: Array<{
    date: string;
    temperature: number;
    windSpeed: number;
    waveHeight: number;
    condition: string;
  }>;
}

export interface MaritimeWeatherAlert {
  id: string;
  type: string;
  severity: string;
  area: string;
  description: string;
  validFrom: string;
  validTo: string;
}
