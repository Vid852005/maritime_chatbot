import { useState } from "react";
import Sidebar from "@/components/layout/sidebar";
import TopBar from "@/components/layout/top-bar";
import RightPanel from "@/components/layout/right-panel";
import ChatInterface from "@/components/chat/chat-interface";
import VoiceInput from "@/components/chat/voice-input";

export default function Dashboard() {
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState(false);

  const handleVoiceInput = () => {
    setIsVoiceModalOpen(true);
  };

  return (
    <div className="flex h-screen bg-background" data-testid="dashboard">
      <Sidebar />
      
      <div className="flex-1 flex flex-col">
        <TopBar
          title="AI Maritime Assistant"
          subtitle="Ask me anything about voyage planning, cargo matching, or market insights"
          onVoiceInput={handleVoiceInput}
        />
        
        <div className="flex-1 flex">
          <ChatInterface />
          <RightPanel />
        </div>
      </div>

      <VoiceInput
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onTranscript={(transcript) => {
          // This will be handled by the ChatInterface component
          console.log("Voice transcript:", transcript);
        }}
      />
    </div>
  );
}
