import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { User, Download, FileText } from "lucide-react";
import RobotAvatar from "@/components/robot-avatar";
import type { ChatMessage } from "@shared/schema";
import { exportChatHistory } from "@/lib/export-utils";
import { useQuery } from "@tanstack/react-query";

interface ChatMessageProps {
  message: ChatMessage;
  isUser?: boolean;
}

export default function ChatMessageComponent({ message, isUser = false }: ChatMessageProps) {
  const timeAgo = message.timestamp 
    ? formatDistanceToNow(new Date(message.timestamp), { addSuffix: true })
    : "Just now";

  // Get all chat messages for export
  const { data: allChatMessages = [] } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat", "demo-user"],
  });

  const handleExportChat = () => {
    exportChatHistory(allChatMessages as ChatMessage[]);
  };

  if (isUser) {
    return (
      <div className="flex items-start space-x-3 justify-end chat-message" data-testid={`user-message-${message.id}`}>
        <div className="flex-1 bg-primary text-primary-foreground rounded-lg p-4 max-w-md ml-auto">
          <p>{message.message}</p>
        </div>
        <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center">
          <User className="text-muted-foreground h-5 w-5" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start space-x-3 chat-message" data-testid={`ai-message-${message.id}`}>
      <RobotAvatar />
      <div className="flex-1 bg-card rounded-lg p-4 border border-border">
        <div className="flex items-center space-x-2 mb-2">
          <span className="font-medium text-foreground">IME Voyage AI</span>
          <span className="text-xs text-muted-foreground">{timeAgo}</span>
        </div>
        
        {message.response ? (
          <div>
            <p className="text-foreground mb-3">{message.response}</p>
            
            {/* Sample action buttons for maritime queries */}
            <div className="flex space-x-2">
              <Button 
                size="sm" 
                variant="outline"
                data-testid="get-weather-forecast"
              >
                Get Weather Forecast
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={handleExportChat}
                data-testid="export-report"
              >
                <Download className="h-4 w-4 mr-1" />
                Export Chat
              </Button>
            </div>
          </div>
        ) : (
          <div className="typing-indicator">
            <div></div>
            <div></div>
            <div></div>
          </div>
        )}
      </div>
    </div>
  );
}
