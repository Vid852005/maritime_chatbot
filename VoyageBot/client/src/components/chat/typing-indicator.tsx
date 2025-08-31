export default function TypingIndicator() {
  return (
    <div className="flex items-center space-x-1" data-testid="typing-indicator">
      <span className="text-sm text-muted-foreground mr-2">AI is thinking</span>
      <div className="typing-indicator">
        <div></div>
        <div></div>
        <div></div>
      </div>
    </div>
  );
}
