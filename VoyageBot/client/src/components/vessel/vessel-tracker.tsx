import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { MapPin, Navigation, Clock, Anchor, Search, RefreshCw } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Vessel } from "@shared/schema";

interface VesselTrackerProps {
  selectedVessel?: string;
  onVesselSelect?: (mmsi: string) => void;
}

export default function VesselTracker({ selectedVessel, onVesselSelect }: VesselTrackerProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [trackingMmsi, setTrackingMmsi] = useState("");
  const { toast } = useToast();

  const { data: vessels = [], isLoading, refetch } = useQuery<Vessel[]>({
    queryKey: ["/api/vessels"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const { data: trackedVessel, isLoading: trackingLoading } = useQuery<Vessel>({
    queryKey: ["/api/vessels", trackingMmsi],
    enabled: !!trackingMmsi,
    refetchInterval: 10000, // Refresh every 10 seconds for tracked vessel
  });

  const trackVesselMutation = useMutation({
    mutationFn: async (mmsi: string) => {
      return await apiRequest("POST", `/api/vessels/${mmsi}/track`, {});
    },
    onSuccess: (response) => {
      toast({
        title: "Vessel Tracking Updated",
        description: "Latest position data has been retrieved.",
      });
      refetch();
    },
    onError: (error) => {
      toast({
        title: "Tracking Error",
        description: "Failed to update vessel position. Please try again.",
        variant: "destructive",
      });
    },
  });

  const filteredVessels = (vessels as Vessel[]).filter((vessel: Vessel) =>
    vessel.vesselName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vessel.mmsi.includes(searchQuery) ||
    vessel.destination?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    if (status?.includes("Under way")) return "bg-green-100 text-green-800 border-green-200";
    if (status?.includes("At anchor")) return "bg-yellow-100 text-yellow-800 border-yellow-200";
    if (status?.includes("Moored")) return "bg-blue-100 text-blue-800 border-blue-200";
    return "bg-gray-100 text-gray-800 border-gray-200";
  };

  const formatLastUpdate = (timestamp: string | Date) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return `${Math.floor(diffMinutes / 1440)}d ago`;
  };

  const handleTrackVessel = (mmsi: string) => {
    setTrackingMmsi(mmsi);
    trackVesselMutation.mutate(mmsi);
    if (onVesselSelect) {
      onVesselSelect(mmsi);
    }
  };

  return (
    <div className="space-y-6" data-testid="vessel-tracker">
      {/* Search and Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by vessel name, MMSI, or destination..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
                data-testid="vessel-search"
              />
            </div>
            <Button 
              variant="outline" 
              onClick={() => refetch()}
              disabled={isLoading}
              data-testid="refresh-vessels"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tracked Vessel Details */}
      {trackedVessel && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Anchor className="h-5 w-5 mr-2" />
              Tracking: {trackedVessel.vesselName || trackedVessel.mmsi}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Position</span>
                </div>
                <p className="text-foreground">
                  {trackedVessel.latitude?.toFixed(4)}°, {trackedVessel.longitude?.toFixed(4)}°
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Navigation className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Course & Speed</span>
                </div>
                <p className="text-foreground">
                  {trackedVessel.course?.toFixed(0)}° at {trackedVessel.speed?.toFixed(1)} kts
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm font-medium">Last Update</span>
                </div>
                <p className="text-foreground">
                  {trackedVessel.lastUpdate ? formatLastUpdate(trackedVessel.lastUpdate) : "No data"}
                </p>
              </div>
            </div>

            <Separator className="my-4" />

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <span className="text-sm text-muted-foreground">Status:</span>
                <Badge 
                  variant="outline"
                  className={getStatusColor(trackedVessel.status || "")}
                >
                  {trackedVessel.status || "Unknown"}
                </Badge>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Destination:</span>
                <span className="ml-2 font-medium">{trackedVessel.destination || "Unknown"}</span>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Type:</span>
                <span className="ml-2">{trackedVessel.vesselType || "Unknown"}</span>
              </div>
              <div>
                <span className="text-sm text-muted-foreground">Length:</span>
                <span className="ml-2">{trackedVessel.length || "Unknown"} m</span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Vessel List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Anchor className="h-5 w-5 mr-2" />
              Active Vessels ({filteredVessels.length})
            </div>
            <Badge variant="outline" className="bg-green-100 text-green-800">
              Live AIS Data
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-muted-foreground">Loading vessels...</p>
            </div>
          ) : filteredVessels.length === 0 ? (
            <div className="text-center py-8">
              <Anchor className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p className="text-muted-foreground">
                {searchQuery ? "No vessels found matching your search" : "No vessels available"}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredVessels.map((vessel: Vessel) => (
                <div
                  key={vessel.mmsi}
                  className={`border rounded-lg p-4 transition-colors cursor-pointer ${
                    selectedVessel === vessel.mmsi 
                      ? "border-primary bg-primary/5" 
                      : "border-border hover:bg-secondary/50"
                  }`}
                  onClick={() => onVesselSelect?.(vessel.mmsi)}
                  data-testid={`vessel-item-${vessel.mmsi}`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="font-semibold text-foreground">
                          {vessel.vesselName || `Vessel ${vessel.mmsi}`}
                        </h3>
                        <Badge 
                          variant="outline"
                          className={getStatusColor(vessel.status || "")}
                        >
                          {vessel.status || "Unknown"}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">MMSI:</span>
                          <span className="ml-2 font-medium">{vessel.mmsi}</span>
                        </div>
                        
                        <div>
                          <span className="text-muted-foreground">Type:</span>
                          <span className="ml-2">{vessel.vesselType || "Unknown"}</span>
                        </div>
                        
                        <div className="flex items-center">
                          <MapPin className="h-3 w-3 mr-1 text-muted-foreground" />
                          <span>
                            {vessel.latitude?.toFixed(3)}°, {vessel.longitude?.toFixed(3)}°
                          </span>
                        </div>
                        
                        <div>
                          <span className="text-muted-foreground">Speed:</span>
                          <span className="ml-2 font-medium">
                            {vessel.speed?.toFixed(1) || "0"} kts
                          </span>
                        </div>
                        
                        <div>
                          <span className="text-muted-foreground">Course:</span>
                          <span className="ml-2">{vessel.course?.toFixed(0) || "---"}°</span>
                        </div>
                        
                        <div>
                          <span className="text-muted-foreground">Destination:</span>
                          <span className="ml-2">{vessel.destination || "Unknown"}</span>
                        </div>
                        
                        <div className="flex items-center">
                          <Clock className="h-3 w-3 mr-1 text-muted-foreground" />
                          <span>
                            {vessel.lastUpdate ? formatLastUpdate(vessel.lastUpdate) : "No data"}
                          </span>
                        </div>
                        
                        <div>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTrackVessel(vessel.mmsi);
                            }}
                            disabled={trackVesselMutation.isPending}
                            data-testid={`track-button-${vessel.mmsi}`}
                          >
                            {trackingMmsi === vessel.mmsi && trackVesselMutation.isPending 
                              ? "Tracking..." 
                              : "Track"
                            }
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
