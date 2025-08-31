import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Thermometer, Wind, Eye, Waves, Calendar } from "lucide-react";

interface WeatherData {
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

interface WeatherDisplayProps {
  weatherData: WeatherData;
}

export default function WeatherDisplay({ weatherData }: WeatherDisplayProps) {
  const getWindDirectionText = (degrees: number) => {
    const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  };

  const getConditionColor = (condition: string) => {
    const lower = condition.toLowerCase();
    if (lower.includes("clear") || lower.includes("sunny")) return "bg-blue-100 text-blue-800";
    if (lower.includes("cloud")) return "bg-gray-100 text-gray-800";
    if (lower.includes("rain") || lower.includes("storm")) return "bg-yellow-100 text-yellow-800";
    return "bg-gray-100 text-gray-800";
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", { 
      month: "short", 
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  };

  return (
    <div className="space-y-6" data-testid="weather-display">
      {/* Current Conditions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Thermometer className="h-5 w-5 mr-2" />
            Current Conditions - {weatherData.location}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Thermometer className="h-5 w-5 text-orange-500 mr-2" />
                <span className="text-2xl font-bold">{weatherData.temperature.toFixed(1)}°C</span>
              </div>
              <p className="text-muted-foreground text-sm">Temperature</p>
              <Badge className={getConditionColor(weatherData.condition)}>
                {weatherData.condition}
              </Badge>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Wind className="h-5 w-5 text-blue-500 mr-2" />
                <span className="text-2xl font-bold">{weatherData.windSpeed.toFixed(1)}</span>
                <span className="text-sm ml-1">kts</span>
              </div>
              <p className="text-muted-foreground text-sm">
                Wind Speed
              </p>
              <p className="text-xs text-muted-foreground">
                {getWindDirectionText(weatherData.windDirection)} ({weatherData.windDirection.toFixed(0)}°)
              </p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Waves className="h-5 w-5 text-cyan-500 mr-2" />
                <span className="text-2xl font-bold">{weatherData.waveHeight.toFixed(1)}</span>
                <span className="text-sm ml-1">m</span>
              </div>
              <p className="text-muted-foreground text-sm">Wave Height</p>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Eye className="h-5 w-5 text-green-500 mr-2" />
                <span className="text-2xl font-bold">{weatherData.visibility.toFixed(1)}</span>
                <span className="text-sm ml-1">km</span>
              </div>
              <p className="text-muted-foreground text-sm">Visibility</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Forecast */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            5-Day Maritime Forecast
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {weatherData.forecast.map((forecast, index) => (
              <div 
                key={index}
                className="flex items-center justify-between p-3 border border-border rounded-lg"
                data-testid={`forecast-day-${index}`}
              >
                <div className="flex items-center space-x-4">
                  <div className="text-sm font-medium min-w-[120px]">
                    {formatDate(forecast.date)}
                  </div>
                  <Badge 
                    variant="outline"
                    className={getConditionColor(forecast.condition)}
                  >
                    {forecast.condition}
                  </Badge>
                </div>

                <div className="flex items-center space-x-6 text-sm">
                  <div className="flex items-center">
                    <Thermometer className="h-4 w-4 mr-1 text-orange-500" />
                    <span>{forecast.temperature.toFixed(0)}°C</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Wind className="h-4 w-4 mr-1 text-blue-500" />
                    <span>{forecast.windSpeed.toFixed(0)} kts</span>
                  </div>
                  
                  <div className="flex items-center">
                    <Waves className="h-4 w-4 mr-1 text-cyan-500" />
                    <span>{forecast.waveHeight.toFixed(1)} m</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Maritime Weather Impact */}
      <Card>
        <CardHeader>
          <CardTitle>Maritime Operations Impact</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 border border-border rounded-lg">
              <div className="text-2xl mb-2">
                {weatherData.windSpeed > 25 ? "⚠️" : weatherData.windSpeed > 15 ? "⚡" : "✅"}
              </div>
              <h4 className="font-medium">Navigation</h4>
              <p className="text-sm text-muted-foreground">
                {weatherData.windSpeed > 25 
                  ? "Challenging conditions" 
                  : weatherData.windSpeed > 15 
                    ? "Moderate conditions" 
                    : "Favorable conditions"}
              </p>
            </div>

            <div className="text-center p-4 border border-border rounded-lg">
              <div className="text-2xl mb-2">
                {weatherData.waveHeight > 4 ? "🌊" : weatherData.waveHeight > 2 ? "〰️" : "🟦"}
              </div>
              <h4 className="font-medium">Cargo Operations</h4>
              <p className="text-sm text-muted-foreground">
                {weatherData.waveHeight > 4 
                  ? "Operations restricted" 
                  : weatherData.waveHeight > 2 
                    ? "Use caution" 
                    : "Safe operations"}
              </p>
            </div>

            <div className="text-center p-4 border border-border rounded-lg">
              <div className="text-2xl mb-2">
                {weatherData.visibility < 5 ? "🌫️" : weatherData.visibility < 10 ? "🌤️" : "☀️"}
              </div>
              <h4 className="font-medium">Visibility</h4>
              <p className="text-sm text-muted-foreground">
                {weatherData.visibility < 5 
                  ? "Poor visibility" 
                  : weatherData.visibility < 10 
                    ? "Reduced visibility" 
                    : "Excellent visibility"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
