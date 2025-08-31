import type { ChatMessage, VoyagePlan, Vessel } from "@shared/schema";

export function downloadFile(content: string, filename: string, mimeType: string = 'text/plain') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportChatHistory(messages: ChatMessage[]) {
  const chatHistory = messages.map(msg => {
    const timestamp = msg.timestamp ? new Date(msg.timestamp).toLocaleString() : 'Unknown';
    const isUser = !msg.response;
    const speaker = isUser ? 'User' : 'IME Voyage AI';
    const content = isUser ? msg.message : msg.response;
    return `[${timestamp}] ${speaker}: ${content}`;
  }).join('\n\n');

  const header = `IME Voyage AI - Chat History\nExported on: ${new Date().toLocaleString()}\n\n`;
  const fullContent = header + chatHistory;

  downloadFile(fullContent, `voyage-ai-chat-${new Date().toISOString().split('T')[0]}.txt`);
}

export function exportRouteData(routeData: any) {
  const exportData = {
    exportedAt: new Date().toISOString(),
    origin: routeData.origin || 'Not specified',
    destination: routeData.destination || 'Not specified',
    vesselType: routeData.vesselType || 'Not specified',
    routes: [
      {
        name: 'Suez Canal Route',
        distance: '11,250 nm',
        duration: '22 days',
        bunkerCost: '$385,000',
        tce: '$18,450/day'
      },
      {
        name: 'Cape of Good Hope Route',
        distance: '13,180 nm',
        duration: '25 days', 
        bunkerCost: '$265,000',
        tce: '$19,200/day'
      }
    ],
    recommendation: 'Cape route saves $120,000 in bunker costs but adds 3 days. Current market conditions favor the longer route for better TCE.'
  };

  downloadFile(JSON.stringify(exportData, null, 2), `voyage-plan-${new Date().toISOString().split('T')[0]}.json`, 'application/json');
}

export function exportVesselData(vessels: Vessel[]) {
  const csvHeader = 'MMSI,Vessel Name,Type,Latitude,Longitude,Speed,Course,Status,Destination,Last Update\n';
  const csvRows = vessels.map(vessel => {
    const lastUpdate = vessel.lastUpdate ? new Date(vessel.lastUpdate).toLocaleString() : '';
    return [
      vessel.mmsi,
      vessel.vesselName || '',
      vessel.vesselType || '',
      vessel.latitude || '',
      vessel.longitude || '',
      vessel.speed || '',
      vessel.course || '',
      vessel.status || '',
      vessel.destination || '',
      lastUpdate
    ].map(field => `"${field}"`).join(',');
  }).join('\n');

  const csvContent = csvHeader + csvRows;
  downloadFile(csvContent, `vessel-tracking-${new Date().toISOString().split('T')[0]}.csv`, 'text/csv');
}

export function exportWeatherReport(weatherData: any, alerts: any[]) {
  const report = {
    exportedAt: new Date().toISOString(),
    currentWeather: {
      location: weatherData?.location || 'Unknown',
      temperature: weatherData?.temperature || 0,
      windSpeed: weatherData?.windSpeed || 0,
      windDirection: weatherData?.windDirection || 0,
      waveHeight: weatherData?.waveHeight || 0,
      visibility: weatherData?.visibility || 0,
      condition: weatherData?.condition || 'Unknown'
    },
    forecast: weatherData?.forecast || [],
    alerts: alerts || []
  };

  downloadFile(JSON.stringify(report, null, 2), `maritime-weather-${new Date().toISOString().split('T')[0]}.json`, 'application/json');
}