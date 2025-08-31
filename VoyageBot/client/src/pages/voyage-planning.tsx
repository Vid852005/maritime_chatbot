import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/top-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Route, Ship, Calculator } from "lucide-react";

export default function VoyagePlanning() {
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState("");
  const [vesselType, setVesselType] = useState("");
  const [routeType, setRouteType] = useState("");
  const { toast } = useToast();

  const planVoyageMutation = useMutation({
    mutationFn: async (planData: any) => {
      return await apiRequest("POST", "/api/voyage-plans", planData);
    },
    onSuccess: (response) => {
      toast({
        title: "Voyage Plan Created",
        description: "Your voyage plan has been generated successfully.",
      });
      console.log("Voyage plan:", response);
    },
    onError: (error) => {
      toast({
        title: "Error",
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

  return (
    <div className="flex h-screen bg-background" data-testid="voyage-planning-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <TopBar
          title="Voyage Planning"
          subtitle="Plan optimal routes and calculate voyage economics"
        />
        
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-4xl mx-auto space-y-6">
            {/* Planning Form */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Route className="h-5 w-5 mr-2" />
                  Create Voyage Plan
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="origin">Origin Port</Label>
                    <Input
                      id="origin"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      placeholder="e.g., Santos"
                      data-testid="origin-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="destination">Destination Port</Label>
                    <Input
                      id="destination"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="e.g., Qingdao"
                      data-testid="destination-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="vessel-type">Vessel Type</Label>
                    <Select value={vesselType} onValueChange={setVesselType}>
                      <SelectTrigger data-testid="vessel-type-select">
                        <SelectValue placeholder="Select vessel type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="panamax">Panamax</SelectItem>
                        <SelectItem value="supramax">Supramax</SelectItem>
                        <SelectItem value="handymax">Handymax</SelectItem>
                        <SelectItem value="capesize">Capesize</SelectItem>
                        <SelectItem value="vlcc">VLCC</SelectItem>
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
                        <SelectItem value="suez">Suez Canal</SelectItem>
                        <SelectItem value="cape">Cape of Good Hope</SelectItem>
                        <SelectItem value="panama">Panama Canal</SelectItem>
                        <SelectItem value="optimal">AI Optimal</SelectItem>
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

            {/* Sample Route Comparison */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Ship className="h-5 w-5 mr-2" />
                  Route Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center text-muted-foreground py-8">
                  <Ship className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Create a voyage plan to see route analysis and recommendations</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
