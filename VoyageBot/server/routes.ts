import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { processMaritimeQuery, analyzeDocument, planVoyage } from "./services/gemini";
import { getMaritimeWeather, getMaritimeWeatherAlerts, getRouteWeather } from "./services/weather";
import { getActiveVessels, getVesselByMmsi, trackVessel, searchVessels, getVesselsInArea, simulateRealTimeUpdates } from "./services/ais";
import { insertChatMessageSchema, insertVoyagePlanSchema, insertDocumentSchema } from "@shared/schema";
import multer from "multer";

const upload = multer({ 
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Start real-time AIS updates simulation
  simulateRealTimeUpdates();

  // Chat endpoints
  app.post("/api/chat", async (req, res) => {
    try {
      const messageData = insertChatMessageSchema.parse(req.body);
      
      // Create the message
      const message = await storage.createChatMessage(messageData);
      
      // Process with AI
      const aiResponse = await processMaritimeQuery(messageData.message);
      
      // Update message with response
      const updatedMessage = await storage.updateChatMessageResponse(message.id, aiResponse.response);
      
      res.json({
        message: updatedMessage,
        aiResponse
      });
    } catch (error) {
      console.error("Chat error:", error);
      res.status(500).json({ error: "Failed to process chat message" });
    }
  });

  app.get("/api/chat/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const messages = await storage.getChatMessages(userId);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch chat messages" });
    }
  });

  // Vessel tracking endpoints
  app.get("/api/vessels", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const vessels = await getActiveVessels(limit);
      res.json(vessels);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vessels" });
    }
  });

  app.get("/api/vessels/:mmsi", async (req, res) => {
    try {
      const { mmsi } = req.params;
      const vessel = await getVesselByMmsi(mmsi);
      
      if (!vessel) {
        return res.status(404).json({ error: "Vessel not found" });
      }
      
      res.json(vessel);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vessel" });
    }
  });

  app.post("/api/vessels/:mmsi/track", async (req, res) => {
    try {
      const { mmsi } = req.params;
      const vessel = await trackVessel(mmsi);
      
      if (!vessel) {
        return res.status(404).json({ error: "Vessel not found" });
      }
      
      res.json(vessel);
    } catch (error) {
      res.status(500).json({ error: "Failed to track vessel" });
    }
  });

  app.get("/api/vessels/search/:query", async (req, res) => {
    try {
      const { query } = req.params;
      const vessels = await searchVessels(query);
      res.json(vessels);
    } catch (error) {
      res.status(500).json({ error: "Failed to search vessels" });
    }
  });

  app.get("/api/vessels/area/:minLat/:maxLat/:minLon/:maxLon", async (req, res) => {
    try {
      const { minLat, maxLat, minLon, maxLon } = req.params;
      const vessels = await getVesselsInArea(
        parseFloat(minLat),
        parseFloat(maxLat),
        parseFloat(minLon),
        parseFloat(maxLon)
      );
      res.json(vessels);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vessels in area" });
    }
  });

  // Weather endpoints
  app.get("/api/weather/:lat/:lon", async (req, res) => {
    try {
      const { lat, lon } = req.params;
      const weather = await getMaritimeWeather(parseFloat(lat), parseFloat(lon));
      
      if (!weather) {
        return res.status(404).json({ error: "Weather data not available" });
      }
      
      res.json(weather);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch weather data" });
    }
  });

  app.get("/api/weather/alerts", async (req, res) => {
    try {
      const alerts = await getMaritimeWeatherAlerts();
      res.json(alerts);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch weather alerts" });
    }
  });

  app.post("/api/weather/route", async (req, res) => {
    try {
      const { waypoints } = req.body;
      
      if (!Array.isArray(waypoints)) {
        return res.status(400).json({ error: "Waypoints must be an array" });
      }
      
      const weatherData = await getRouteWeather(waypoints);
      res.json(weatherData);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch route weather" });
    }
  });

  // Voyage planning endpoints
  app.post("/api/voyage-plans", async (req, res) => {
    try {
      const planData = insertVoyagePlanSchema.parse(req.body);
      
      // Create initial plan
      const plan = await storage.createVoyagePlan(planData);
      
      // Generate detailed plan using AI
      const aiPlan = await planVoyage(planData.origin, planData.destination, planData.vesselType);
      
      res.json({
        plan,
        aiAnalysis: aiPlan
      });
    } catch (error) {
      console.error("Voyage planning error:", error);
      res.status(500).json({ error: "Failed to create voyage plan" });
    }
  });

  app.get("/api/voyage-plans/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const plans = await storage.getVoyagePlans(userId);
      res.json(plans);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch voyage plans" });
    }
  });

  app.get("/api/voyage-plans/plan/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const plan = await storage.getVoyagePlan(id);
      
      if (!plan) {
        return res.status(404).json({ error: "Voyage plan not found" });
      }
      
      res.json(plan);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch voyage plan" });
    }
  });

  // Document analysis endpoints
  app.post("/api/documents", upload.single('document'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No file uploaded" });
      }

      const documentData = insertDocumentSchema.parse({
        userId: req.body.userId,
        fileName: req.file.originalname,
        fileType: req.file.mimetype,
        fileSize: req.file.size,
      });

      // Create document record
      const document = await storage.createDocument(documentData);

      // Analyze document content if it's text-based
      let analysis = null;
      if (req.file.mimetype === 'text/plain' || req.file.mimetype === 'application/pdf') {
        const documentText = req.file.buffer.toString('utf-8');
        analysis = await analyzeDocument(documentText, req.file.mimetype);
        
        // Update document with analysis
        await storage.updateDocumentAnalysis(document.id, analysis);
      }

      res.json({
        document,
        analysis
      });
    } catch (error) {
      console.error("Document upload error:", error);
      res.status(500).json({ error: "Failed to process document" });
    }
  });

  app.get("/api/documents/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const documents = await storage.getDocuments(userId);
      res.json(documents);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch documents" });
    }
  });

  // Voice transcription endpoint
  app.post("/api/voice/transcribe", async (req, res) => {
    try {
      const { audioData } = req.body;
      
      // In a real implementation, you would use a speech-to-text service
      // For now, return a mock transcription
      const transcription = "Plan a voyage from Santos to Qingdao";
      
      res.json({ transcription });
    } catch (error) {
      res.status(500).json({ error: "Failed to transcribe audio" });
    }
  });

  // General AI query endpoint
  app.post("/api/ai/query", async (req, res) => {
    try {
      const { query } = req.body;
      
      if (!query) {
        return res.status(400).json({ error: "Query is required" });
      }
      
      const response = await processMaritimeQuery(query);
      res.json(response);
    } catch (error) {
      console.error("AI query error:", error);
      res.status(500).json({ error: "Failed to process query" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
