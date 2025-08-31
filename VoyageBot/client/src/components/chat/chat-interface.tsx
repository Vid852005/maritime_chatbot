import { useState, useRef, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Paperclip, Send, Mic } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import ChatMessageComponent from "./chat-message";
import VoiceInput from "./voice-input";
import RobotAvatar from "@/components/robot-avatar";
import type { ChatMessage } from "@shared/schema";

export default function ChatInterface() {
  const [message, setMessage] = useState("");
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock user ID for demo
  const userId = "demo-user";

  const { data: chatMessages = [] } = useQuery<ChatMessage[]>({
    queryKey: ["/api/chat", userId],
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (messageText: string) => {
      return await apiRequest("POST", "/api/chat", {
        userId,
        message: messageText,
        messageType: "text",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/chat", userId] });
      setMessage("");
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
      console.error("Error sending message:", error);
    },
  });

  const handleSendMessage = (messageText?: string) => {
    const textToSend = messageText || message;
    if (!textToSend.trim()) return;
    
    sendMessageMutation.mutate(textToSend);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleVoiceTranscript = (transcript: string) => {
    handleSendMessage(transcript);
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages]);

  // Sample quick action buttons
  const quickActions = [
    {
      title: "🚢 Voyage Planning",
      description: "Route optimization & costs",
      query: "Plan a voyage from Santos to Qingdao via Suez vs Cape, give bunker costs.",
    },
    {
      title: "📦 Cargo Matching", 
      description: "Find profitable cargoes",
      query: "Find available cargo from Rotterdam to Singapore for a Supramax vessel.",
    },
    {
      title: "📊 Market Insights",
      description: "BDI, bunker prices & trends", 
      query: "What are the current bunker prices in Singapore and how do they compare to last month?",
    },
    {
      title: "📋 Document Analysis",
      description: "Charter parties & PDAs",
      query: "Help me analyze the key terms in a time charter contract.",
    },
  ];

  return (
    <div className="flex-1 flex flex-col h-full" data-testid="chat-interface">
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar" data-testid="messages-container">
        {/* Welcome Message */}
        {(chatMessages as ChatMessage[]).length === 0 && (
          <div className="flex items-start space-x-3 chat-message">
            <RobotAvatar />
            <div className="flex-1 bg-card rounded-lg p-4 border border-border">
              <div className="flex items-center space-x-2 mb-2">
                <span className="font-medium text-foreground">IME Voyage AI</span>
                <span className="text-xs text-muted-foreground">Just now</span>
              </div>
              <p className="text-foreground mb-3">
                👋 Welcome to IME Voyage AI Assistant! I'm here to help with maritime operations:
              </p>
              <div className="grid grid-cols-2 gap-2">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="secondary"
                    className="text-left p-2 h-auto justify-start"
                    onClick={() => handleSendMessage(action.query)}
                    data-testid={`quick-action-${index}`}
                  >
                    <div>
                      <div className="text-sm font-medium">{action.title}</div>
                      <div className="text-xs text-muted-foreground">{action.description}</div>
                    </div>
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Chat Messages */}
        {(chatMessages as ChatMessage[]).map((msg: ChatMessage) => (
          <ChatMessageComponent key={msg.id} message={msg} />
        ))}

        {/* Loading indicator when sending */}
        {sendMessageMutation.isPending && (
          <div className="flex items-start space-x-3 chat-message">
            <RobotAvatar />
            <div className="bg-card rounded-lg p-4 border border-border">
              <div className="typing-indicator">
                <div></div>
                <div></div>
                <div></div>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Chat Input */}
      <div className="p-6 border-t border-border bg-card">
        <div className="flex space-x-4">
          <div className="flex-1">
            <div className="relative">
              <Input
                type="text"
                placeholder="Ask about voyage planning, cargo matching, weather, or upload documents..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                className="pr-12"
                disabled={sendMessageMutation.isPending}
                data-testid="chat-input"
              />
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 h-auto p-1"
                data-testid="attach-file-button"
              >
                <Paperclip className="h-4 w-4" />
              </Button>
            </div>
            <div className="flex items-center mt-2 space-x-4 text-sm text-muted-foreground">
              <span>💡 Try: "What's the cheapest bunker port between Singapore and Qingdao?"</span>
            </div>
          </div>
          <Button
            onClick={() => setIsVoiceModalOpen(true)}
            variant="outline"
            className="px-4"
            data-testid="voice-input-button"
          >
            <Mic className="h-4 w-4" />
          </Button>
          <Button
            onClick={() => handleSendMessage()}
            disabled={!message.trim() || sendMessageMutation.isPending}
            className="px-6"
            data-testid="send-message-button"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Voice Input Modal */}
      <VoiceInput
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onTranscript={handleVoiceTranscript}
      />
    </div>
  );
}
