import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Route, Calculator, TrendingUp, Clock, Fuel, DollarSign } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { exportRouteData } from "@/lib/export-utils";

interface RoutePlannerProps {
  className?: string;
}

export default function RoutePlanner({ className = "" }: RoutePlannerProps) {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [vesselType, setVesselType] = useState("");
  const [routeType, setRouteType] = useState("");
  const [planResult, setPlanResult] = useState<any>(null);
  const { toast } = useToast();

  const handleExportRoute = () => {
    const routeData = {
      origin: origin,
      destination: destination,
      vesselType: vesselType
    };
    exportRouteData(routeData);
  };

  const planVoyageMutation = useMutation({
    mutationFn: async (planData: any) => {
      const response = await apiRequest("POST", "/api/voyage-plans", planData);
      return await response.json();
    },
    onSuccess: (response) => {
      setPlanResult(response);
      toast({
        title: "Voyage Plan Created",
        description: "Your voyage plan has been generated successfully.",
      });
    },
    onError: (error) => {
      toast({
        title: "Planning Error",
        description: "Failed to create voyage plan. Please try again.",
        variant: "destructive",
      });
      console.error("Error creating voyage plan:", error);
    },
  });

  const handlePlanVoyage = () => {
    if (!origin || !destination || !vesselType || !routeType) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    planVoyageMutation.mutate({
      userId: "demo-user",
      origin,
      destination,
      vesselType,
      routeType,
    });
  };

  const vesselTypes = [
    { value: "panamax", label: "Panamax (65,000-80,000 DWT)" },
    { value: "supramax", label: "Supramax (50,000-65,000 DWT)" },
    { value: "handymax", label: "Handymax (40,000-50,000 DWT)" },
    { value: "capesize", label: "Capesize (120,000+ DWT)" },
    { value: "vlcc", label: "VLCC (200,000+ DWT)" },
  ];

  const routeOptions = [
    { value: "suez", label: "Suez Canal Route" },
    { value: "cape", label: "Cape of Good Hope" },
    { value: "panama", label: "Panama Canal" },
    { value: "optimal", label: "AI Optimal Route" },
  ];

  const samplePorts = [
    "Rotterdam", "Singapore", "Shanghai", "Santos", "Qingdao", "Hamburg", 
    "Los Angeles", "Dubai", "Antwerp", "Bremen", "Felixstowe", "Busan"
  ];

  return (
    <div className={`space-y-6 ${className}`} data-testid="route-planner">
      {/* Planning Form */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Route className="h-5 w-5 mr-2" />
            Voyage Planning
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="origin">Origin Port</Label>
              <Input
                id="origin"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g., Santos"
                list="ports"
                data-testid="origin-input"
              />
              <datalist id="ports">
                {samplePorts.map(port => (
                  <option key={port} value={port} />
                ))}
              </datalist>
            </div>
            <div>
              <Label htmlFor="destination">Destination Port</Label>
              <Input
                id="destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g., Qingdao"
                list="ports"
                data-testid="destination-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="vessel-type">Vessel Type</Label>
              <Select value={vesselType} onValueChange={setVesselType}>
                <SelectTrigger data-testid="vessel-type-select">
                  <SelectValue placeholder="Select vessel type" />
                </SelectTrigger>
                <SelectContent>
                  {vesselTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="route-type">Route Preference</Label>
              <Select value={routeType} onValueChange={setRouteType}>
                <SelectTrigger data-testid="route-type-select">
                  <SelectValue placeholder="Select route" />
                </SelectTrigger>
                <SelectContent>
                  {routeOptions.map(route => (
                    <SelectItem key={route.value} value={route.value}>
                      {route.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            onClick={handlePlanVoyage}
            disabled={planVoyageMutation.isPending}
            className="w-full"
            data-testid="plan-voyage-button"
          >
            <Calculator className="h-4 w-4 mr-2" />
            {planVoyageMutation.isPending ? "Planning..." : "Plan Voyage"}
          </Button>
        </CardContent>
      </Card>

      {/* Route Comparison Results */}
      {planResult && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <TrendingUp className="h-5 w-5 mr-2" />
              Route Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* AI Analysis Text */}
              <div className="bg-secondary rounded-lg p-4">
                <h4 className="font-medium mb-2">AI Analysis</h4>
                <p className="text-sm text-muted-foreground">
                  {typeof planResult.aiAnalysis === 'string' 
                    ? planResult.aiAnalysis 
                    : "Route analysis completed. See details below."}
                </p>
              </div>

              {/* Sample Route Comparison Table */}
              <div className="bg-secondary rounded-lg p-4">
                <h4 className="font-medium mb-3">Route Comparison - {origin} to {destination}</h4>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="text-left py-2">Route</th>
                        <th className="text-right py-2">Distance</th>
                        <th className="text-right py-2">ETA</th>
                        <th className="text-right py-2">Bunker Cost</th>
                        <th className="text-right py-2">TCE</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-border">
                        <td className="py-2 font-medium">Suez Canal</td>
                        <td className="text-right py-2">11,250 nm</td>
                        <td className="text-right py-2">22 days</td>
                        <td className="text-right py-2">$385,000</td>
                        <td className="text-right py-2">$18,450/day</td>
                      </tr>
                      <tr>
                        <td className="py-2 font-medium">Cape of Good Hope</td>
                        <td className="text-right py-2">13,180 nm</td>
                        <td className="text-right py-2">25 days</td>
                        <td className="text-right py-2">$265,000</td>
                        <td className="text-right py-2">$19,200/day</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Recommendation */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                <p className="text-sm">
                  <strong>💡 Recommendation:</strong> Cape route saves $120,000 in bunker costs but adds 3 days. 
                  Current market conditions favor the longer route for better TCE.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <Button variant="outline" size="sm" data-testid="get-weather-forecast">
                  Get Weather Forecast
                </Button>
                <Button variant="outline" size="sm" onClick={handleExportRoute} data-testid="export-report">
                  Export Report
                </Button>
                <Button variant="outline" size="sm" data-testid="save-plan">
                  Save Plan
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
