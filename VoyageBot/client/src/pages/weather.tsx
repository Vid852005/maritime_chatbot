import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/top-bar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { CloudSun, MapPin, Wind, Eye, Waves, AlertTriangle, Navigation, Download } from "lucide-react";
import WeatherDisplay from "@/components/weather/weather-display";
import { useToast } from "@/hooks/use-toast";
import type { WeatherData, MaritimeWeatherAlert } from "@shared/schema";
import { exportWeatherReport } from "@/lib/export-utils";

export default function Weather() {
  const [latitude, setLatitude] = useState("25.7617");
  const [longitude, setLongitude] = useState("55.9779");
  const [searchLocation, setSearchLocation] = useState("");
  const { toast } = useToast();

  const handleExportWeather = () => {
    exportWeatherReport(weatherData, weatherAlerts as MaritimeWeatherAlert[]);
  };

  const { data: weatherData, isLoading: weatherLoading, refetch: refetchWeather } = useQuery<WeatherData>({
    queryKey: ["/api/weather", latitude, longitude],
    enabled: !!(latitude && longitude),
  });

  const { data: weatherAlerts = [] } = useQuery<MaritimeWeatherAlert[]>({
    queryKey: ["/api/weather/alerts"],
    refetchInterval: 300000, // Refresh every 5 minutes
  });

  const handleLocationSearch = () => {
    if (!searchLocation.trim()) {
      toast({
        title: "Location Required",
        description: "Please enter coordinates or location name.",
        variant: "destructive",
      });
      return;
    }

    // For demo, we'll use fixed coordinates
    // In real implementation, you'd geocode the location
    setLatitude("51.5074");
    setLongitude("-0.1278");
    refetchWeather();
  };

  const presetLocations = [
    { name: "Singapore", lat: "1.3521", lon: "103.8198" },
    { name: "Rotterdam", lat: "51.9244", lon: "4.4777" },
    { name: "Shanghai", lat: "31.2304", lon: "121.4737" },
    { name: "Dubai", lat: "25.2048", lon: "55.2708" },
    { name: "Panama Canal", lat: "9.0801", lon: "-79.6818" },
    { name: "Suez Canal", lat: "30.0444", lon: "32.3426" },
  ];

  const handlePresetLocation = (lat: string, lon: string) => {
    setLatitude(lat);
    setLongitude(lon);
    refetchWeather();
  };

  const getSeverityColor = (severity: string) => {
    switch (severity.toLowerCase()) {
      case "high": return "bg-red-100 text-red-800 border-red-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="flex h-screen bg-background" data-testid="weather-page">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <TopBar
          title="Maritime Weather"
          subtitle="Real-time weather conditions and forecasts for maritime operations"
        />
        
        <div className="flex-1 p-6 overflow-y-auto">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Location Search */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <MapPin className="h-5 w-5 mr-2" />
                  Weather Location
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <label className="text-sm font-medium mb-1 block">Latitude</label>
                    <Input
                      value={latitude}
                      onChange={(e) => setLatitude(e.target.value)}
                      placeholder="25.7617"
                      data-testid="latitude-input"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-1 block">Longitude</label>
                    <Input
                      value={longitude}
                      onChange={(e) => setLongitude(e.target.value)}
                      placeholder="55.9779"
                      data-testid="longitude-input"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button 
                      onClick={() => refetchWeather()}
                      disabled={weatherLoading}
                      className="w-full"
                      data-testid="get-weather-button"
                    >
                      <CloudSun className="h-4 w-4 mr-2" />
                      {weatherLoading ? "Loading..." : "Get Weather"}
                    </Button>
                  </div>
                </div>

                {/* Preset Locations */}
                <div>
                  <label className="text-sm font-medium mb-2 block">Quick Locations</label>
                  <div className="flex flex-wrap gap-2">
                    {presetLocations.map((location) => (
                      <Button
                        key={location.name}
                        variant="outline"
                        size="sm"
                        onClick={() => handlePresetLocation(location.lat, location.lon)}
                        data-testid={`preset-location-${location.name.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        {location.name}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Weather Data */}
            {weatherData && (
              <WeatherDisplay weatherData={weatherData} />
            )}

            {/* Weather Alerts */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <AlertTriangle className="h-5 w-5 mr-2" />
                    Maritime Weather Alerts ({weatherAlerts.length})
                  </div>
                  <Button variant="outline" size="sm" onClick={handleExportWeather} data-testid="export-weather">
                    <Download className="h-4 w-4 mr-2" />
                    Export Report
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {weatherAlerts.length === 0 ? (
                  <div className="text-center py-8">
                    <CloudSun className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p className="text-muted-foreground">No active weather alerts</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {(weatherAlerts as MaritimeWeatherAlert[]).map((alert: MaritimeWeatherAlert) => (
                      <div
                        key={alert.id}
                        className="border border-border rounded-lg p-4"
                        data-testid={`weather-alert-${alert.id}`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-2">
                              <h4 className="font-semibold text-foreground">{alert.type}</h4>
                              <Badge 
                                variant="outline"
                                className={getSeverityColor(alert.severity)}
                              >
                                {alert.severity}
                              </Badge>
                            </div>
                            <p className="text-muted-foreground text-sm mb-2">{alert.area}</p>
                            <p className="text-foreground">{alert.description}</p>
                            <div className="mt-2 text-xs text-muted-foreground">
                              Valid: {new Date(alert.validFrom).toLocaleString()} - {new Date(alert.validTo).toLocaleString()}
                            </div>
                          </div>
                          <AlertTriangle className="h-5 w-5 text-orange-500 ml-4" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Route Weather Planning */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Navigation className="h-5 w-5 mr-2" />
                  Route Weather Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Navigation className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p className="text-muted-foreground mb-4">
                    Get weather conditions along your planned route
                  </p>
                  <Button variant="outline" data-testid="plan-route-weather">
                    Plan Route Weather
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
