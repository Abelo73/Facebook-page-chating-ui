import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Sidebar from './components/chat/Sidebar';
import ChatHeader from './components/chat/ChatHeader';
import MessageList from './components/chat/MessageList';
import ChatInput from './components/chat/ChatInput';
import StatusMessage from './components/chat/StatusMessage';
import type { Message, StatusType } from './types';

const PAGE_ID = '776222798908813';
const CORRECT_PSID = "25043918065192865";

function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [recipientId, setRecipientId] = useState('');
  const [psid, setPsid] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [statusType, setStatusType] = useState<StatusType>('info');
  const [isUserAtBottom, setIsUserAtBottom] = useState(true);
  const [isUserScrolling, setIsUserScrolling] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [previousMessageCount, setPreviousMessageCount] = useState(0);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const scrollAreaRef = useRef<HTMLDivElement>(null) as React.RefObject<HTMLDivElement>;

  const updateStatus = (message: string, type: StatusType = 'info') => {
    setStatusMessage(message);
    setStatusType(type);
  };

  const handleScroll = (e: Event) => {
    const target = e.target as HTMLElement;
    if (target) {
      const { scrollTop, scrollHeight, clientHeight } = target;
      const isAtBottom = scrollTop + clientHeight >= scrollHeight - 10; // 10px tolerance
      setIsUserAtBottom(isAtBottom);

      // Reset unread count when user scrolls to bottom
      if (isAtBottom) {
        setUnreadCount(0);
      }

      // If user starts scrolling manually, set scrolling flag
      if (!isUserScrolling) {
        setIsUserScrolling(true);
        // Reset the flag after scrolling stops
        setTimeout(() => setIsUserScrolling(false), 150);
      }
    }
  };

  const normalizeMessage = (raw: any): Message | null => {
    if (!raw) {
      return null;
    }

    const text = typeof raw.text === 'string' ? raw.text : '';
    const senderId = typeof raw.senderId === 'string' ? raw.senderId : '';
    const senderName = typeof raw.senderName === 'string' ? raw.senderName : '';
    const recipientId = typeof raw.recipientId === 'string'
      ? raw.recipientId
      : typeof raw.recipientIdEcho === 'string'
        ? raw.recipientIdEcho
        : '';
    const timestamp = typeof raw.timestamp === 'string' ? raw.timestamp : new Date().toISOString();

    if (!text.trim() || !senderId.trim() || !recipientId.trim()) {
      return null;
    }

    return {
      id: typeof raw.id === 'number' ? raw.id : undefined,
      text,
      senderId,
      senderName,
      recipientId,
      timestamp,
    };
  };

  useEffect(() => {
    const fetchMessages = () => {
      axios.get<Message[]>('http://localhost:8080/api/messages')
        .then(response => {
          const sanitized = Array.isArray(response.data)
            ? response.data.map(normalizeMessage).filter((msg): msg is Message => msg !== null)
            : [];
          setMessages(sanitized);
          setUnreadCount(0); // Reset unread count on initial load
          setPreviousMessageCount(sanitized.length);
          setIsInitialLoad(false); // Mark that initial load is complete
        })
        .catch(error => console.error('Error fetching messages:', error));
    };
    fetchMessages();
    const interval = setInterval(fetchMessages, 1000);

    axios.get('http://localhost:8080/api/messages/latest-psid')
      .then(response => {
        const rawPsid = response.data.trim();
        if (rawPsid && rawPsid.length > 0 && rawPsid !== 'null' && rawPsid !== 'undefined') {
          setPsid(rawPsid);
          setRecipientId(rawPsid);
          updateStatus(`Replying to PSID ${rawPsid}.`, 'info');
        } else {
          setPsid(CORRECT_PSID);
          setRecipientId(CORRECT_PSID);
          updateStatus(`Using default PSID ${CORRECT_PSID}.`, 'info');
        }
      })
      .catch(error => {
        console.error('Error fetching PSID:', error);
        setPsid(CORRECT_PSID);
        setRecipientId(CORRECT_PSID);
        updateStatus(`Using default PSID ${CORRECT_PSID}.`, 'info');
      });

    return () => {
      clearInterval(interval);
    };
  }, []);

  // Track new messages for unread indicator (only after initial load)
  useEffect(() => {
    if (!isInitialLoad && messages.length > previousMessageCount && !isUserAtBottom && !isUserScrolling) {
      const newMessageCount = messages.length - previousMessageCount;
      setUnreadCount(prev => prev + newMessageCount);
    }
    setPreviousMessageCount(messages.length);
  }, [messages.length, previousMessageCount, isUserAtBottom, isUserScrolling, isInitialLoad]);

  // Set up scroll event listeners
  useEffect(() => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-slot="scroll-area-viewport"]') ||
        scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport"]') ||
        scrollAreaRef.current.querySelector('.scroll-area-viewport');

      if (viewport) {
        viewport.addEventListener('scroll', handleScroll);
        return () => viewport.removeEventListener('scroll', handleScroll);
      }
    }
  }, []);

  // Facebook-style: NO auto-scroll when new messages arrive
  // Users must manually scroll or send messages to scroll down

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-slot="scroll-area-viewport"]') ||
        scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport"]') ||
        scrollAreaRef.current.querySelector('.scroll-area-viewport');
      if (viewport) {
        viewport.scrollTo({
          top: viewport.scrollHeight,
          behavior: 'smooth'
        });
        // Update state to reflect that we're now at the bottom and reset unread count
        setIsUserAtBottom(true);
        setUnreadCount(0);
      }
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) {
      console.warn('Cannot send empty message');
      updateStatus('Cannot send empty message.', 'error');
      return;
    }
    if (!recipientId || recipientId === PAGE_ID) {
      console.warn('Invalid recipient ID. Please enter a valid User PSID (not Page ID).');
      updateStatus('Invalid recipient ID. Provide a valid User PSID (not the Page ID).', 'error');
      return;
    }
    const payload = {
      recipient: { id: recipientId },
      message: { text: newMessage },
    };

    console.log('Sending message payload:', payload);
    try {
      const response = await axios.post('http://localhost:8080/api/messages', payload);
      console.log('Message sent successfully:', response.data);
      const createdMessage = normalizeMessage({
        ...response.data,
        text: response.data?.text ?? newMessage,
        recipientId: response.data?.recipientId ?? CORRECT_PSID,
        timestamp: response.data?.timestamp ?? new Date().toISOString(),
      });

      if (createdMessage) {
        setMessages((prev) => [...prev, createdMessage]);
        setTimeout(() => scrollToBottom(), 150);
      }
      setNewMessage('');
      // Update status with recipient name or PSID
      const recipientName = messages.find(msg => msg.senderId === recipientId)?.senderName || recipientId;
      updateStatus(`Message sent to ${recipientName}`, 'success');
    } catch (error) {
      console.error('Error sending message:', error);
      updateStatus('Failed to send message. Check server logs.', 'error');
    }
  };

  const hasDisplayPsid = typeof psid === 'string'
    && psid.length > 0
    && !psid.toLowerCase().includes('no psid available');
  const psidPlaceholder = hasDisplayPsid
    ? `User PSID: ${psid}`
    : 'Enter User PSID (send a message to page first)';

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-background">
      <Sidebar
        recipientId={recipientId}
        psid={psid}
        psidPlaceholder={psidPlaceholder}
        onRecipientIdChange={setRecipientId}
      />

      <main className="flex-1 flex flex-col">
        <ChatHeader
          recipientId={recipientId}
          psidPlaceholder={psidPlaceholder}
          onRecipientIdChange={setRecipientId}
          unreadCount={unreadCount}
        />

        <StatusMessage message={statusMessage} type={statusType} />

        <div className="flex-1 overflow-hidden">
          <MessageList messages={messages} scrollAreaRef={scrollAreaRef} />
        </div>

        <ChatInput
          newMessage={newMessage}
          onNewMessageChange={setNewMessage}
          onSendMessage={sendMessage}
        />
      </main>
    </div>
  );
}

export default App;