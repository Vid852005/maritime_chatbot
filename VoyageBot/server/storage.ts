import { 
  type User, 
  type InsertUser, 
  type ChatMessage, 
  type InsertChatMessage,
  type Vessel,
  type InsertVessel,
  type VoyagePlan,
  type InsertVoyagePlan,
  type Document,
  type InsertDocument
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // User methods
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Chat message methods
  getChatMessages(userId: string, limit?: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  updateChatMessageResponse(id: string, response: string): Promise<ChatMessage | undefined>;

  // Vessel methods
  getVessels(limit?: number): Promise<Vessel[]>;
  getVesselByMmsi(mmsi: string): Promise<Vessel | undefined>;
  createVessel(vessel: InsertVessel): Promise<Vessel>;
  updateVessel(mmsi: string, updates: Partial<Vessel>): Promise<Vessel | undefined>;

  // Voyage plan methods
  getVoyagePlans(userId: string): Promise<VoyagePlan[]>;
  createVoyagePlan(plan: InsertVoyagePlan): Promise<VoyagePlan>;
  getVoyagePlan(id: string): Promise<VoyagePlan | undefined>;

  // Document methods
  getDocuments(userId: string): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
  updateDocumentAnalysis(id: string, analysis: any): Promise<Document | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private chatMessages: Map<string, ChatMessage>;
  private vessels: Map<string, Vessel>;
  private voyagePlans: Map<string, VoyagePlan>;
  private documents: Map<string, Document>;

  constructor() {
    this.users = new Map();
    this.chatMessages = new Map();
    this.vessels = new Map();
    this.voyagePlans = new Map();
    this.documents = new Map();
    
    // Initialize with sample AIS data
    this.initializeAISData();
  }

  private initializeAISData() {
    const sampleVessels: InsertVessel[] = [
      {
        mmsi: "311379000",
        vesselName: "MAERSK EDINBURGH",
        vesselType: "Container Ship",
        length: 347,
        width: 43,
        draught: 14.5,
        latitude: 25.7617,
        longitude: 55.9779,
        speed: 13.4,
        course: 145.0,
        heading: 147,
        status: "Under way using engine",
        destination: "QINGDAO",
      },
      {
        mmsi: "244093000",
        vesselName: "MSC LORETO",
        vesselType: "Container Ship",
        length: 366,
        width: 51,
        draught: 15.2,
        latitude: 36.8968,
        longitude: 30.7133,
        speed: 10.3,
        course: 125.0,
        heading: 128,
        status: "Under way using engine",
        destination: "SINGAPORE",
      },
      {
        mmsi: "249803000",
        vesselName: "COSCO SHIPPING PANAMA",
        vesselType: "Container Ship",
        length: 400,
        width: 58,
        draught: 16.0,
        latitude: 8.9824,
        longitude: -79.5199,
        speed: 11.7,
        course: 270.0,
        heading: 272,
        status: "Under way using engine",
        destination: "SHANGHAI",
      }
    ];

    sampleVessels.forEach(vessel => {
      const id = randomUUID();
      const vesselWithId: Vessel = {
        ...vessel,
        id,
        lastUpdate: new Date(),
      };
      this.vessels.set(vessel.mmsi, vesselWithId);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async getChatMessages(userId: string, limit = 50): Promise<ChatMessage[]> {
    return Array.from(this.chatMessages.values())
      .filter(message => message.userId === userId)
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0))
      .slice(0, limit);
  }

  async createChatMessage(insertMessage: InsertChatMessage): Promise<ChatMessage> {
    const id = randomUUID();
    const message: ChatMessage = {
      ...insertMessage,
      id,
      timestamp: new Date(),
      response: null,
    };
    this.chatMessages.set(id, message);
    return message;
  }

  async updateChatMessageResponse(id: string, response: string): Promise<ChatMessage | undefined> {
    const message = this.chatMessages.get(id);
    if (message) {
      message.response = response;
      this.chatMessages.set(id, message);
      return message;
    }
    return undefined;
  }

  async getVessels(limit = 100): Promise<Vessel[]> {
    return Array.from(this.vessels.values())
      .sort((a, b) => (b.lastUpdate?.getTime() || 0) - (a.lastUpdate?.getTime() || 0))
      .slice(0, limit);
  }

  async getVesselByMmsi(mmsi: string): Promise<Vessel | undefined> {
    return this.vessels.get(mmsi);
  }

  async createVessel(insertVessel: InsertVessel): Promise<Vessel> {
    const id = randomUUID();
    const vessel: Vessel = {
      ...insertVessel,
      id,
      lastUpdate: new Date(),
    };
    this.vessels.set(insertVessel.mmsi, vessel);
    return vessel;
  }

  async updateVessel(mmsi: string, updates: Partial<Vessel>): Promise<Vessel | undefined> {
    const vessel = this.vessels.get(mmsi);
    if (vessel) {
      const updatedVessel = { ...vessel, ...updates, lastUpdate: new Date() };
      this.vessels.set(mmsi, updatedVessel);
      return updatedVessel;
    }
    return undefined;
  }

  async getVoyagePlans(userId: string): Promise<VoyagePlan[]> {
    return Array.from(this.voyagePlans.values())
      .filter(plan => plan.userId === userId)
      .sort((a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0));
  }

  async createVoyagePlan(insertPlan: InsertVoyagePlan): Promise<VoyagePlan> {
    const id = randomUUID();
    const plan: VoyagePlan = {
      ...insertPlan,
      id,
      distance: null,
      estimatedDays: null,
      bunkerCost: null,
      tce: null,
      weatherRisk: null,
      routeData: null,
      createdAt: new Date(),
    };
    this.voyagePlans.set(id, plan);
    return plan;
  }

  async getVoyagePlan(id: string): Promise<VoyagePlan | undefined> {
    return this.voyagePlans.get(id);
  }

  async getDocuments(userId: string): Promise<Document[]> {
    return Array.from(this.documents.values())
      .filter(doc => doc.userId === userId)
      .sort((a, b) => (b.uploadedAt?.getTime() || 0) - (a.uploadedAt?.getTime() || 0));
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...insertDocument,
      id,
      analysis: null,
      uploadedAt: new Date(),
    };
    this.documents.set(id, document);
    return document;
  }

  async updateDocumentAnalysis(id: string, analysis: any): Promise<Document | undefined> {
    const document = this.documents.get(id);
    if (document) {
      document.analysis = analysis;
      this.documents.set(id, document);
      return document;
    }
    return undefined;
  }
}

export const storage = new MemStorage();
