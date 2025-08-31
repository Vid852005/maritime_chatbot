import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/top-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Anchor, Search, MapPin, Clock, Download } from "lucide-react";
import type { Vessel } from "@shared/schema";
import { exportVesselData } from "@/lib/export-utils";

export default function VesselTracking() {
  const [searchQuery, setSearchQuery] = useState("");

  const handleExportVessels = () => {
    if (vessels && vessels.length > 0) {
      exportVesselData(vessels as Vessel[]);
    }
  };

  const { data: vessels = [], isLoading } = useQuery<Vessel[]>({
    queryKey: ["/api/vessels"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const filteredVessels = (vessels as Vessel[]).filter((vessel: Vessel) =>
    vessel.vesselName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    vessel.mmsi.includes(searchQuery) ||
    vessel.destination?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    if (status?.includes("Under way")) return "bg-green-100 text-green-800";
    if (status?.includes("At anchor")) return "bg-yellow-100 text-yellow-800";
    if (status?.includes("Moored")) return "bg-blue-100 text-blue-800";
    return "bg-gray-100 text-gray-800";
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

  return (
    <div className="flex h-screen bg-background" data-testid="vessel-tracking-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <TopBar
          title="Vessel Tracking"
          subtitle="Monitor real-time vessel positions and status updates"
        />
        
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Search and Filters */}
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
                      data-testid="vessel-search-input"
                    />
                  </div>
                  <Button variant="outline" data-testid="advanced-filters">
                    Advanced Filters
                  </Button>
                  <Button variant="outline" onClick={handleExportVessels} data-testid="export-vessels">
                    <Download className="h-4 w-4 mr-2" />
                    Export CSV
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Vessel List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Anchor className="h-5 w-5 mr-2" />
                  Active Vessels ({filteredVessels.length})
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
                        className="border border-border rounded-lg p-4 hover:bg-secondary/50 transition-colors"
                        data-testid={`vessel-card-${vessel.mmsi}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-3">
                              <h3 className="font-semibold text-foreground">
                                {vessel.vesselName || `Vessel ${vessel.mmsi}`}
                              </h3>
                              <Badge 
                                variant="secondary"
                                className={getStatusColor(vessel.status || "")}
                              >
                                {vessel.status || "Unknown"}
                              </Badge>
                            </div>
                            
                            <div className="mt-2 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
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
                                  data-testid={`track-vessel-${vessel.mmsi}`}
                                >
                                  Track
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
        </div>
      </div>
    </div>
  );
}
