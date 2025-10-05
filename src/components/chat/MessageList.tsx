import React from 'react';
import { ScrollArea } from '../ui/scroll-area';
import { Avatar, AvatarFallback } from '../ui/avatar';
import type { Message, MessageGroup } from '../../types';

interface MessageListProps {
    messages: Message[];
    scrollAreaRef: React.RefObject<HTMLDivElement>;
}

const MessageList: React.FC<MessageListProps> = ({ messages, scrollAreaRef }) => {
    const PAGE_ID = '776222798908813';

    const parseTimestamp = (timestamp: string): number => {
        if (timestamp.includes('T') && timestamp.includes('Z')) {
            return new Date(timestamp).getTime();
        } else {
            return isNaN(Number(timestamp)) ? Date.now() : Number(timestamp);
        }
    };

    const formatTime = (timestamp: string): string => {
        const date = new Date(parseTimestamp(timestamp));
        return isNaN(date.getTime()) ? 'Invalid Date' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const renderMessageGroup = (currentGroup: MessageGroup, isPageMessage: boolean) => {
        if (isPageMessage) {
            return (
                <div key={`group-${currentGroup.senderId}-${currentGroup.groupTime}`} className="flex justify-end gap-2 mb-4">
                    <div className="flex flex-col items-end max-w-[70%]">
                        <div className="flex flex-col gap-1 w-full">
                            {currentGroup.messages.map((groupMsg) => (
                                <div
                                    key={`${groupMsg.timestamp}-${groupMsg.id ?? groupMsg.senderId}`}
                                    className="rounded-2xl px-4 py-3 text-sm shadow-sm bg-blue-600 text-white"
                                    style={{
                                        borderBottomRightRadius: '4px',
                                        background: 'linear-gradient(135deg, #0084ff 0%, #44c8f5 100%)'
                                    }}
                                >
                                    <p className="whitespace-pre-line break-words leading-relaxed">{groupMsg.text}</p>
                                    <span className="mt-2 block text-xs text-white/80 text-right">
                                        {formatTime(groupMsg.timestamp)}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                    <Avatar className="h-8 w-8 flex-shrink-0 mt-auto">
                        <AvatarFallback className="bg-blue-100 text-blue-600 font-semibold">
                            {currentGroup.senderName.charAt(0).toUpperCase()}
                        </AvatarFallback>
                    </Avatar>
                </div>
            );
        } else {
            return (
                <div key={`group-${currentGroup.senderId}-${currentGroup.groupTime}`} className="mb-4">
                    <div className="flex gap-3 justify-start">
                        <Avatar className="h-8 w-8 flex-shrink-0 mt-1">
                            <AvatarFallback className="bg-gray-100 text-gray-600 font-semibold">
                                {currentGroup.senderName.charAt(0).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <div className="flex flex-col items-start max-w-[70%]">
                            <span className="text-sm font-semibold text-gray-700 mb-1 px-1">
                                {currentGroup.senderName}
                            </span>
                            <div className="flex flex-col gap-1 w-full">
                                {currentGroup.messages.map((groupMsg) => (
                                    <div
                                        key={`${groupMsg.timestamp}-${groupMsg.id ?? groupMsg.senderId}`}
                                        className="rounded-2xl px-4 py-3 text-sm shadow-sm bg-gray-100 text-gray-800"
                                        style={{
                                            borderBottomLeftRadius: '4px',
                                            background: '#f0f2f5'
                                        }}
                                    >
                                        <p className="whitespace-pre-line break-words leading-relaxed">{groupMsg.text}</p>
                                        <span className="mt-2 block text-xs text-gray-500">
                                            {formatTime(groupMsg.timestamp)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            );
        }
    };

    const messageGroups: React.ReactElement[] = [];
    let currentGroup: MessageGroup | null = null;

    messages.forEach((msg) => {
        const messageTime = parseTimestamp(msg.timestamp);

        if (currentGroup === null || (currentGroup as MessageGroup).senderId !== msg.senderId) {
            if (currentGroup !== null) {
                messageGroups.push(renderMessageGroup(currentGroup, (currentGroup as MessageGroup).senderId === PAGE_ID));
            }

            currentGroup = {
                senderId: msg.senderId,
                senderName: msg.senderName || 'Unknown User',
                messages: [],
                groupTime: messageTime,
            };
            currentGroup.messages.push(msg);
        } else {
            const timeDiff = messageTime - (currentGroup as MessageGroup).groupTime;
            const sameSender = (currentGroup as MessageGroup).senderId === msg.senderId;

            if (sameSender && timeDiff < 300000) { // 5 minutes
                currentGroup.messages.push(msg);
            } else {
                // Push the completed group
                messageGroups.push(renderMessageGroup(currentGroup, (currentGroup as MessageGroup).senderId === PAGE_ID));

                // Start a new group
                currentGroup = {
                    senderId: msg.senderId,
                    senderName: msg.senderName || 'Unknown User',
                    messages: [msg],
                    groupTime: messageTime,
                };
            }
        }
    });

    // Don't forget the last group
    if (currentGroup !== null) {
        messageGroups.push(renderMessageGroup(currentGroup, (currentGroup as MessageGroup).senderId === PAGE_ID));
    }

    return (
        <ScrollArea className="h-full px-4 py-6" ref={scrollAreaRef}>
            <div className="mx-auto flex w-full max-w-3xl flex-col">
                {messageGroups}
            </div>
        </ScrollArea>
    );
};

export default MessageList;
