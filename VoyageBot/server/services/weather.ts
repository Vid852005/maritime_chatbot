export interface WeatherData {
  location: string;
  temperature: number;
  windSpeed: number;
  windDirection: number;
  waveHeight: number;
  visibility: number;
  condition: string;
  forecast: WeatherForecast[];
}

export interface WeatherForecast {
  date: string;
  temperature: number;
  windSpeed: number;
  waveHeight: number;
  condition: string;
}

export interface MaritimeWeatherAlert {
  id: string;
  type: string;
  severity: string;
  area: string;
  description: string;
  validFrom: string;
  validTo: string;
}

export async function getMaritimeWeather(lat: number, lon: number): Promise<WeatherData | null> {
  try {
    const apiKey = process.env.WEATHER_API_KEY || process.env.VITE_WEATHER_API_KEY;
    
    if (!apiKey) {
      console.warn("Weather API key not found, returning mock data");
      return getMockWeatherData(lat, lon);
    }

    // Using OpenWeatherMap API
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    );

    if (!response.ok) {
      throw new Error(`Weather API error: ${response.status}`);
    }

    const data = await response.json();
    
    return {
      location: data.name || `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
      temperature: data.main.temp,
      windSpeed: data.wind.speed * 1.944, // Convert m/s to knots
      windDirection: data.wind.deg,
      waveHeight: Math.random() * 3 + 1, // Mock wave height as not available in basic API
      visibility: data.visibility / 1000, // Convert to km
      condition: data.weather[0].description,
      forecast: await getWeatherForecast(lat, lon, apiKey),
    };
  } catch (error) {
    console.error("Error fetching weather data:", error);
    return getMockWeatherData(lat, lon);
  }
}

async function getWeatherForecast(lat: number, lon: number, apiKey: string): Promise<WeatherForecast[]> {
  try {
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`
    );

    if (!response.ok) {
      return getMockForecast();
    }

    const data = await response.json();
    
    return data.list.slice(0, 5).map((item: any) => ({
      date: item.dt_txt,
      temperature: item.main.temp,
      windSpeed: item.wind.speed * 1.944,
      waveHeight: Math.random() * 3 + 1,
      condition: item.weather[0].description,
    }));
  } catch (error) {
    console.error("Error fetching forecast:", error);
    return getMockForecast();
  }
}

function getMockWeatherData(lat: number, lon: number): WeatherData {
  return {
    location: `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
    temperature: 22 + Math.random() * 10,
    windSpeed: 10 + Math.random() * 20,
    windDirection: Math.random() * 360,
    waveHeight: 1 + Math.random() * 3,
    visibility: 8 + Math.random() * 2,
    condition: "Clear sky",
    forecast: getMockForecast(),
  };
}

function getMockForecast(): WeatherForecast[] {
  const forecasts = [];
  for (let i = 1; i <= 5; i++) {
    const date = new Date();
    date.setDate(date.getDate() + i);
    forecasts.push({
      date: date.toISOString(),
      temperature: 20 + Math.random() * 15,
      windSpeed: 8 + Math.random() * 25,
      waveHeight: 1 + Math.random() * 4,
      condition: ["Clear", "Partly cloudy", "Overcast", "Light rain"][Math.floor(Math.random() * 4)],
    });
  }
  return forecasts;
}

export async function getMaritimeWeatherAlerts(): Promise<MaritimeWeatherAlert[]> {
  // Mock maritime weather alerts
  return [
    {
      id: "1",
      type: "Gale Warning",
      severity: "High",
      area: "North Atlantic",
      description: "Gale force winds expected 35-45 knots from SW",
      validFrom: new Date().toISOString(),
      validTo: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "2",
      type: "Heavy Weather",
      severity: "Medium",
      area: "Mediterranean Sea",
      description: "Rough seas, wave heights 3-5 meters",
      validFrom: new Date().toISOString(),
      validTo: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
    },
  ];
}

export async function getRouteWeather(waypoints: { lat: number; lon: number }[]): Promise<WeatherData[]> {
  const weatherData = [];
  
  for (const point of waypoints) {
    const weather = await getMaritimeWeather(point.lat, point.lon);
    if (weather) {
      weatherData.push(weather);
    }
  }
  
  return weatherData;
}
