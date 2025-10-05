export interface Message {
  id?: number;
  text: string;
  senderId: string;
  recipientId: string;
  timestamp: string;
  senderName?: string;
}

export interface MessageGroup {
  senderId: string;
  senderName: string;
  messages: Message[];
  groupTime: number;
}

export type StatusType = 'info' | 'success' | 'error';
