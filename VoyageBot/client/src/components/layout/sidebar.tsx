import { Link, useLocation } from "wouter";
import { 
  MessageSquare, 
  Route, 
  Anchor, 
  FileText, 
  TrendingUp, 
  CloudSun, 
  Ship, 
  User, 
  Settings 
} from "lucide-react";

export default function Sidebar() {
  const [location] = useLocation();

  const navItems = [
    { href: "/", icon: MessageSquare, label: "AI Assistant", active: location === "/" },
    { href: "/voyage-planning", icon: Route, label: "Voyage Planning", active: location === "/voyage-planning" },
    { href: "/vessel-tracking", icon: Anchor, label: "Vessel Tracking", active: location === "/vessel-tracking" },
    { href: "/document-analysis", icon: FileText, label: "Document Analysis", active: location === "/document-analysis" },
    { href: "/weather", icon: CloudSun, label: "Weather", active: location === "/weather" },
  ];

  return (
    <div className="w-64 maritime-gradient text-white flex flex-col h-screen" data-testid="sidebar">
      {/* Header */}
      <div className="p-6 border-b border-blue-600">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center">
            <Ship className="text-blue-800 h-6 w-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg">IME Voyage AI</h1>
            <p className="text-blue-200 text-sm">Maritime Assistant</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={`flex items-center space-x-3 p-3 rounded-lg transition-colors cursor-pointer ${
                  item.active 
                    ? "bg-blue-600 text-white" 
                    : "hover:bg-blue-600/50 text-blue-100"
                }`}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
              >
                <item.icon className="h-5 w-5" />
                <span>{item.label}</span>
              </div>
            </Link>
          ))}
        </div>
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-blue-600">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <User className="text-white h-4 w-4" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium">Captain Smith</p>
            <p className="text-xs text-blue-200">Maritime Professional</p>
          </div>
          <button className="text-blue-200 hover:text-white" data-testid="settings-button">
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
