import React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface ChatHeaderProps {
  recipientId: string;
  psidPlaceholder: string;
  onRecipientIdChange: (value: string) => void;
  unreadCount?: number;
  showSidebar?: boolean;
}

const ChatHeader: React.FC<ChatHeaderProps> = ({
  recipientId,
  psidPlaceholder,
  onRecipientIdChange,
  unreadCount = 0,
  showSidebar = false
}) => {
  return (
    <header className={`flex items-center gap-3 border-b bg-white/80 px-6 py-4 shadow-sm backdrop-blur ${showSidebar ? '' : 'relative'}`}>
      <Avatar className="h-10 w-10">
        <AvatarImage src="https://via.placeholder.com/40" alt="You" />
        <AvatarFallback>YOU</AvatarFallback>
      </Avatar>
      <div className="flex flex-col">
        <span className="text-base font-semibold text-foreground">You</span>
        <span className="text-sm text-muted-foreground">Facebook Page</span>
      </div>
      <div className="ml-auto flex items-center gap-2">
        <Input
          type="text"
          value={recipientId}
          onChange={(e) => onRecipientIdChange(e.target.value)}
          className="w-64 rounded-full bg-muted/60 border-none text-sm focus-visible:ring-0"
          placeholder={psidPlaceholder}
        />
        <Button variant="outline" className="rounded-full text-sm">
          View profile
        </Button>
      </div>
      {/* Unread message indicator */}
      {!showSidebar && unreadCount > 0 && (
        <div className="relative">
          <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </div>
        </div>
      )}
    </header>
  );
};

export default ChatHeader;
