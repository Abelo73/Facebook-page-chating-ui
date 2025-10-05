import React from 'react';
import ChatHeader from './ChatHeader';
import { ScrollArea } from '@radix-ui/react-scroll-area';
import { Button } from '../ui/button';
import { Input } from '../ui/input';

interface SidebarProps {
    recipientId: string;
    psid: string | null;
    psidPlaceholder: string;
    onRecipientIdChange: (value: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({
    recipientId,
    psid,
    psidPlaceholder,
    onRecipientIdChange
}) => {
    return (
        <aside className="hidden md:flex w-80 flex-col border-r bg-white/80 backdrop-blur">
            <div className="flex items-center justify-between px-4 py-3 border-b">
                <h2 className="text-lg font-semibold text-blue-600">Messenger</h2>
                <Button size="icon" variant="ghost">
                    <span className="sr-only">New chat</span>
                    +
                </Button>
            </div>
            <div className="px-3 py-2">
                <Input
                    className="rounded-full bg-muted/60 border-none focus-visible:ring-0"
                />
            </div>
            <ScrollArea className="flex-1 px-1">
                <ChatHeader
                    recipientId={recipientId}
                    psidPlaceholder={psidPlaceholder}
                    onRecipientIdChange={onRecipientIdChange}
                    showSidebar={true}
                />
            </ScrollArea>
        </aside>
    );
};

export default Sidebar;
