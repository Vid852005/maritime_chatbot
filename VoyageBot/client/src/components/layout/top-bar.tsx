import { Button } from "@/components/ui/button";
import { Mic } from "lucide-react";

interface TopBarProps {
  title: string;
  subtitle: string;
  onVoiceInput?: () => void;
}

export default function TopBar({ title, subtitle, onVoiceInput }: TopBarProps) {
  return (
    <header className="bg-card border-b border-border p-4" data-testid="top-bar">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold text-foreground">{title}</h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>
        <div className="flex items-center space-x-4">
          {/* Real-time status indicators */}
          <div className="flex items-center space-x-2 text-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full pulse-dot"></div>
            <span className="text-muted-foreground">AIS Data Live</span>
          </div>
          <div className="flex items-center space-x-2 text-sm">
            <div className="w-2 h-2 bg-blue-500 rounded-full pulse-dot"></div>
            <span className="text-muted-foreground">Weather Updated</span>
          </div>
          {onVoiceInput && (
            <Button 
              onClick={onVoiceInput}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="voice-input-button"
            >
              <Mic className="h-4 w-4 mr-2" />
              Voice Input
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
