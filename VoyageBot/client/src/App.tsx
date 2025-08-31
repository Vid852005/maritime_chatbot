import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/pages/dashboard";
import VoyagePlanning from "@/pages/voyage-planning";
import VesselTracking from "@/pages/vessel-tracking";
import DocumentAnalysis from "@/pages/document-analysis";
import Weather from "@/pages/weather";
import NotFound from "@/pages/not-found";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/voyage-planning" component={VoyagePlanning} />
      <Route path="/vessel-tracking" component={VesselTracking} />
      <Route path="/document-analysis" component={DocumentAnalysis} />
      <Route path="/weather" component={Weather} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
