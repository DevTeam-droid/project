import { useState, useEffect, useRef } from 'react';
import { X, Send, Loader2 } from 'lucide-react';
import { HandymanProfile } from '../types';
import { supabase } from '../lib/supabase';

interface Message {
  id: string;
  sender_id: string;
  message: string;
  created_at: string;
}

interface ChatModalProps {
  handyman: HandymanProfile;
  appointmentId: string | null;
  currentUserId: string;
  onClose: () => void;
}

export const ChatModal = ({ handyman, appointmentId, currentUserId, onClose }: ChatModalProps) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (appointmentId) {
      loadMessages();
      const subscription = subscribeToMessages();
      return () => {
        subscription.unsubscribe();
      };
    } else {
      setIsLoading(false);
    }
  }, [appointmentId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    if (!appointmentId) return;

    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('appointment_id', appointmentId)
      .order('created_at', { ascending: true });

    if (!error && data) {
      setMessages(data);
    }
    setIsLoading(false);
  };

  const subscribeToMessages = () => {
    const channel = supabase
      .channel(`chat:${appointmentId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'chat_messages',
          filter: `appointment_id=eq.${appointmentId}`,
        },
        (payload) => {
          setMessages((prev) => [...prev, payload.new as Message]);
        }
      )
      .subscribe();

    return channel;
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !appointmentId || isSending) return;

    setIsSending(true);
    const { error } = await supabase.from('chat_messages').insert({
      appointment_id: appointmentId,
      sender_id: currentUserId,
      message: newMessage.trim(),
    });

    if (!error) {
      setNewMessage('');
    }
    setIsSending(false);
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white dark:bg-gray-900 rounded-[32px] max-w-2xl w-full h-[600px] flex flex-col animate-in zoom-in duration-300">
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-800">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary text-xl font-black">
              {handyman.full_name[0]}
            </div>
            <div>
              <h2 className="text-xl font-black text-gray-900 dark:text-white">
                {handyman.full_name}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {handyman.city}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-3 bg-gray-100 dark:bg-gray-800 rounded-2xl text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition-all active:scale-90"
          >
            <X size={24} />
          </button>
        </div>

        {!appointmentId ? (
          <div className="flex-1 flex items-center justify-center p-8">
            <div className="text-center">
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                You need to schedule an appointment first before you can chat.
              </p>
              <button
                onClick={onClose}
                className="px-6 py-3 bg-primary text-white rounded-2xl font-bold transition-all active:scale-95"
              >
                Close
              </button>
            </div>
          </div>
        ) : isLoading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 size={40} className="animate-spin text-primary" />
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center text-gray-500 dark:text-gray-400 py-8">
                  No messages yet. Start the conversation!
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sender_id === currentUserId ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[70%] rounded-[20px] px-5 py-3 ${
                        message.sender_id === currentUserId
                          ? 'bg-primary text-white'
                          : 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
                      }`}
                    >
                      <p className="text-sm font-medium leading-relaxed">{message.message}</p>
                      <p
                        className={`text-[10px] mt-1 ${
                          message.sender_id === currentUserId
                            ? 'text-white/70'
                            : 'text-gray-500 dark:text-gray-400'
                        }`}
                      >
                        {formatTime(message.created_at)}
                      </p>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-6 border-t border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Type your message..."
                  className="flex-1 bg-gray-50 dark:bg-gray-800 rounded-[24px] px-6 py-4 outline-none font-medium text-lg border-2 border-transparent focus:border-primary transition-all dark:text-white placeholder-gray-400"
                  disabled={isSending}
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim() || isSending}
                  className="p-4 bg-primary text-white rounded-[24px] hover:bg-primary/90 transition-all active:scale-90 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100"
                >
                  {isSending ? <Loader2 size={24} className="animate-spin" /> : <Send size={24} />}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
