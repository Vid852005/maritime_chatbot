import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Anchor, TrendingUp } from "lucide-react";
import type { Vessel } from "@shared/schema";

export default function RightPanel() {
  const { data: vessels, isLoading: vesselsLoading } = useQuery<Vessel[]>({
    queryKey: ["/api/vessels"],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const vesselCount = vessels?.length || 0;

  return (
    <div className="w-80 border-l border-border bg-card h-full overflow-y-auto custom-scrollbar" data-testid="right-panel">
      {/* Live Data Panel */}
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-foreground mb-3">Live Maritime Data</h3>
        
        {/* AIS Vessels Count */}
        <div className="bg-secondary rounded-lg p-3 mb-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Active Vessels</span>
            <span className="font-bold text-lg text-foreground" data-testid="vessel-count">
              {vesselsLoading ? "..." : vesselCount.toLocaleString()}
            </span>
          </div>
          <div className="flex items-center mt-1">
            <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
            <span className="text-xs text-muted-foreground">Updated 2 sec ago</span>
          </div>
        </div>

        {/* Weather Status */}
        <div className="bg-secondary rounded-lg p-3 mb-3">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Global Weather</span>
            <i className="fas fa-cloud-sun text-blue-500"></i>
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            3 storm systems tracked
          </div>
        </div>

        {/* Market Indicators */}
        <div className="bg-secondary rounded-lg p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">BDI Index</span>
            <span className="font-bold text-green-600">↗ 1,247</span>
          </div>
          <div className="text-xs text-muted-foreground">+5% today</div>
        </div>
      </div>

      {/* Recent Vessels */}
      <div className="p-4 border-b border-border">
        <h3 className="font-semibold text-foreground mb-3">Recent AIS Updates</h3>
        <div className="space-y-2">
          {vesselsLoading ? (
            <div className="text-sm text-muted-foreground">Loading vessels...</div>
          ) : (
            vessels?.slice(0, 3).map((vessel: Vessel) => (
              <div key={vessel.mmsi} className="text-sm p-2 bg-secondary rounded" data-testid={`vessel-update-${vessel.mmsi}`}>
                <div className="font-medium">MMSI: {vessel.mmsi}</div>
                <div className="text-muted-foreground text-xs">
                  {vessel.status} - {vessel.speed?.toFixed(1)} kts
                </div>
              </div>
            ))
          )}
        </div>
        <Button 
          variant="ghost" 
          className="w-full mt-3 text-sm text-primary hover:text-primary/80"
          data-testid="view-all-vessels"
        >
          View All Vessels →
        </Button>
      </div>

      {/* Quick Actions */}
      <div className="p-4">
        <h3 className="font-semibold text-foreground mb-3">Quick Actions</h3>
        <div className="space-y-2">
          <Button 
            variant="secondary" 
            className="w-full text-left p-3 h-auto justify-start"
            data-testid="quick-upload-document"
          >
            <div>
              <div className="font-medium text-sm flex items-center">
                <FileText className="h-4 w-4 mr-2" />
                Upload Document
              </div>
              <div className="text-xs text-muted-foreground">Analyze Charter Party or PDA</div>
            </div>
          </Button>
          <Button 
            variant="secondary" 
            className="w-full text-left p-3 h-auto justify-start"
            data-testid="quick-track-vessel"
          >
            <div>
              <div className="font-medium text-sm flex items-center">
                <Anchor className="h-4 w-4 mr-2" />
                Track Vessel
              </div>
              <div className="text-xs text-muted-foreground">Real-time position & ETA</div>
            </div>
          </Button>
          <Button 
            variant="secondary" 
            className="w-full text-left p-3 h-auto justify-start"
            data-testid="quick-market-alert"
          >
            <div>
              <div className="font-medium text-sm flex items-center">
                <TrendingUp className="h-4 w-4 mr-2" />
                Market Alert
              </div>
              <div className="text-xs text-muted-foreground">Setup price notifications</div>
            </div>
          </Button>
        </div>
      </div>
    </div>
  );
}
