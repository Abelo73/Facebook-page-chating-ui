import React from 'react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface ChatInputProps {
  newMessage: string;
  onNewMessageChange: (value: string) => void;
  onSendMessage: () => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  newMessage,
  onNewMessageChange,
  onSendMessage
}) => {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  return (
    <footer className="border-t bg-white/80 px-6 py-4">
      <div className="mx-auto flex w-full max-w-3xl items-center gap-3 rounded-full bg-muted/60 px-4 py-2">
        <Button variant="ghost" size="icon" className="text-blue-600">
          😊
        </Button>
        <Input
          type="text"
          value={newMessage}
          onChange={(e) => onNewMessageChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="border-none bg-transparent text-sm focus-visible:ring-0"
          placeholder="Aa"
        />
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-blue-600">
            📎
          </Button>
          <Button
            onClick={onSendMessage}
            className="rounded-full bg-blue-600 px-6 text-sm text-white hover:bg-blue-500"
          >
            Send
          </Button>
        </div>
      </div>
    </footer>
  );
};

export default ChatInput;
