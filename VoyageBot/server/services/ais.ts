import { storage } from "../storage";
import type { Vessel, InsertVessel } from "@shared/schema";

export interface AISUpdate {
  mmsi: string;
  latitude: number;
  longitude: number;
  speed: number;
  course: number;
  heading: number;
  status: string;
  timestamp: Date;
}

export async function getActiveVessels(limit = 100): Promise<Vessel[]> {
  return await storage.getVessels(limit);
}

export async function getVesselByMmsi(mmsi: string): Promise<Vessel | undefined> {
  return await storage.getVesselByMmsi(mmsi);
}

export async function updateVesselPosition(mmsi: string, update: Partial<AISUpdate>): Promise<Vessel | undefined> {
  return await storage.updateVessel(mmsi, {
    ...update,
    lastUpdate: new Date(),
  });
}

export async function trackVessel(mmsi: string): Promise<Vessel | undefined> {
  const vessel = await storage.getVesselByMmsi(mmsi);
  
  if (vessel) {
    // Simulate position updates for demo
    const newLat = vessel.latitude! + (Math.random() - 0.5) * 0.01;
    const newLon = vessel.longitude! + (Math.random() - 0.5) * 0.01;
    const newSpeed = vessel.speed! + (Math.random() - 0.5) * 2;
    
    return await storage.updateVessel(mmsi, {
      latitude: newLat,
      longitude: newLon,
      speed: Math.max(0, newSpeed),
      lastUpdate: new Date(),
    });
  }
  
  return undefined;
}

export function simulateRealTimeUpdates() {
  setInterval(async () => {
    const vessels = await storage.getVessels(10);
    
    for (const vessel of vessels) {
      // Simulate movement
      const speedChange = (Math.random() - 0.5) * 1; // ±0.5 knots
      const courseChange = (Math.random() - 0.5) * 10; // ±5 degrees
      
      const newSpeed = Math.max(0, Math.min(25, (vessel.speed || 0) + speedChange));
      const newCourse = ((vessel.course || 0) + courseChange + 360) % 360;
      
      // Calculate new position based on speed and course
      const distanceNm = (newSpeed * (30 / 3600)); // Distance in 30 seconds
      const latChange = (distanceNm / 60) * Math.cos(newCourse * Math.PI / 180);
      const lonChange = (distanceNm / 60) * Math.sin(newCourse * Math.PI / 180) / Math.cos((vessel.latitude || 0) * Math.PI / 180);
      
      await storage.updateVessel(vessel.mmsi, {
        latitude: (vessel.latitude || 0) + latChange,
        longitude: (vessel.longitude || 0) + lonChange,
        speed: newSpeed,
        course: newCourse,
        lastUpdate: new Date(),
      });
    }
  }, 30000); // Update every 30 seconds
}

export async function searchVessels(query: string): Promise<Vessel[]> {
  const vessels = await storage.getVessels(1000);
  
  return vessels.filter(vessel => 
    vessel.vesselName?.toLowerCase().includes(query.toLowerCase()) ||
    vessel.mmsi.includes(query) ||
    vessel.destination?.toLowerCase().includes(query.toLowerCase())
  );
}

export async function getVesselsInArea(
  minLat: number, 
  maxLat: number, 
  minLon: number, 
  maxLon: number
): Promise<Vessel[]> {
  const vessels = await storage.getVessels(1000);
  
  return vessels.filter(vessel => 
    vessel.latitude && vessel.longitude &&
    vessel.latitude >= minLat && vessel.latitude <= maxLat &&
    vessel.longitude >= minLon && vessel.longitude <= maxLon
  );
}
