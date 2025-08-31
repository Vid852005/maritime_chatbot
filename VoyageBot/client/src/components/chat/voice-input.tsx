import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Mic, MicOff, Square } from "lucide-react";
import { useVoiceRecognition } from "@/hooks/use-voice-recognition";

interface VoiceInputProps {
  isOpen: boolean;
  onClose: () => void;
  onTranscript: (transcript: string) => void;
}

export default function VoiceInput({ isOpen, onClose, onTranscript }: VoiceInputProps) {
  const {
    isRecording,
    transcript,
    error,
    isSupported,
    startRecording,
    stopRecording,
    clearTranscript,
  } = useVoiceRecognition({
    continuous: false,
    interimResults: true,
    language: 'en-US',
  });

  const handleStart = () => {
    clearTranscript();
    startRecording();
  };

  const handleStop = () => {
    stopRecording();
    if (transcript.trim()) {
      onTranscript(transcript.trim());
      onClose();
    }
  };

  const handleCancel = () => {
    stopRecording();
    clearTranscript();
    onClose();
  };

  if (!isSupported) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-md" data-testid="voice-input-modal">
          <DialogHeader>
            <DialogTitle>Voice Input Not Supported</DialogTitle>
          </DialogHeader>
          <div className="text-center py-6">
            <p className="text-muted-foreground mb-4">
              Voice recognition is not supported in your browser. Please try using Chrome or Edge.
            </p>
            <Button onClick={onClose}>Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md" data-testid="voice-input-modal">
        <DialogHeader>
          <DialogTitle>Voice Input</DialogTitle>
        </DialogHeader>
        <div className="text-center py-6">
          <div className={`w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-4 ${isRecording ? 'voice-recording' : ''}`}>
            <Mic className="text-primary-foreground h-8 w-8" />
          </div>
          
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {isRecording ? "Listening..." : "Voice Input"}
          </h3>
          
          <p className="text-muted-foreground mb-4">
            {isRecording 
              ? "Speak your maritime query..." 
              : "Click the microphone to start recording"
            }
          </p>

          {transcript && (
            <div className="bg-secondary p-3 rounded-lg mb-4 text-left">
              <p className="text-sm text-foreground">{transcript}</p>
            </div>
          )}

          {error && (
            <div className="bg-destructive/10 border border-destructive/20 p-3 rounded-lg mb-4">
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <div className="flex justify-center space-x-4">
            {!isRecording ? (
              <>
                <Button 
                  onClick={handleStart}
                  className="bg-primary text-primary-foreground"
                  data-testid="start-recording"
                >
                  <Mic className="h-4 w-4 mr-2" />
                  Start Recording
                </Button>
                <Button 
                  variant="secondary" 
                  onClick={handleCancel}
                  data-testid="cancel-voice-input"
                >
                  Cancel
                </Button>
              </>
            ) : (
              <>
                <Button 
                  onClick={handleStop}
                  className="bg-green-600 text-white hover:bg-green-700"
                  data-testid="stop-recording"
                >
                  <Square className="h-4 w-4 mr-2" />
                  Stop & Send
                </Button>
                <Button 
                  variant="destructive" 
                  onClick={handleCancel}
                  data-testid="cancel-recording"
                >
                  <MicOff className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
