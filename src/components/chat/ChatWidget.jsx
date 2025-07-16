import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Send, X, Loader2, ArrowLeft, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useChatStore } from '@/stores/chatStore';
import { cn } from '@/lib/utils';
import { getCurrentUserFromStorage } from '@/lib/storage';

const ChatWidget = () => {
  const user = getCurrentUserFromStorage();
  const {
    isWidgetOpen,
    toggleWidget,
    closeWidget,
    conversations,
    activeConversationId,
    messages,
    isConversationsLoading,
    isMessagesLoading,
    fetchConversations,
    setActiveConversation,
    sendMessage,
    subscribeToMessages,
  } = useChatStore();

  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (isWidgetOpen && user) {
      fetchConversations(user.id);
    }
  }, [isWidgetOpen, user, fetchConversations]);

  useEffect(() => {
    if (!activeConversationId) return;
    const subscription = subscribeToMessages(activeConversationId);
    return () => subscription.unsubscribe();
  }, [activeConversationId, subscribeToMessages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (newMessage.trim()) {
      sendMessage(newMessage.trim());
      setNewMessage('');
    }
  };

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  return (
    <>
      <div className="fixed bottom-5 right-5 z-50">
        <Button onClick={toggleWidget} className="rounded-full w-16 h-16 shadow-lg bg-primary hover:bg-primary/90">
          <AnimatePresence>
            {isWidgetOpen ? (
              <motion.div key="close" initial={{ rotate: -90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} exit={{ rotate: 90, scale: 0 }}>
                <X className="h-8 w-8" />
              </motion.div>
            ) : (
              <motion.div key="open" initial={{ rotate: 90, scale: 0 }} animate={{ rotate: 0, scale: 1 }} exit={{ rotate: -90, scale: 0 }}>
                <MessageSquare className="h-8 w-8" />
              </motion.div>
            )}
          </AnimatePresence>
        </Button>
      </div>

      <AnimatePresence>
        {isWidgetOpen && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="fixed bottom-24 right-5 w-[380px] h-[500px] bg-white dark:bg-slate-800 rounded-lg shadow-2xl flex flex-col border border-slate-200 dark:border-slate-700 overflow-hidden"
          >
            <header className="p-4 border-b dark:border-slate-700 flex items-center justify-between bg-slate-50 dark:bg-slate-900/50">
              {activeConversationId ? (
                <>
                  <Button variant="ghost" size="icon" onClick={() => setActiveConversation(null)}>
                    <ArrowLeft className="h-5 w-5" />
                  </Button>
                  <div className="text-center">
                    <h3 className="font-bold">{activeConversation?.otherParticipant?.first_name} {activeConversation?.otherParticipant?.surname}</h3>
                  </div>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={activeConversation?.otherParticipant?.profile_picture_url} />
                    <AvatarFallback>
                      {activeConversation?.otherParticipant?.first_name?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </>
              ) : (
                <>
                  <h3 className="font-bold text-lg">Conversations</h3>
                  <Button variant="ghost" size="icon" onClick={closeWidget}>
                    <X className="h-5 w-5" />
                  </Button>
                </>
              )}
            </header>

            <div className="flex-1 overflow-y-auto">
              {activeConversationId ? (
                <div className="p-4 flex flex-col h-full">
                  {isMessagesLoading ? (
                    <div className="flex-1 flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>
                  ) : (
                    <>
                      <div className="flex-1 space-y-4">
                        {messages.map(msg => (
                          <div key={msg.id} className={cn("flex items-end gap-2", msg.sender_id === user.id ? "justify-end" : "justify-start")}>
                            {msg.sender_id !== user.id && (
                              <Avatar className="h-8 w-8">
                                <AvatarImage src={activeConversation?.otherParticipant?.profile_picture_url} />
                                <AvatarFallback>{activeConversation?.otherParticipant?.first_name?.charAt(0)}</AvatarFallback>
                              </Avatar>
                            )}
                            <div className={cn("max-w-xs p-3 rounded-lg", msg.sender_id === user.id ? "bg-primary text-white rounded-br-none" : "bg-slate-200 dark:bg-slate-700 rounded-bl-none")}>
                              <p className="text-sm">{msg.content}</p>
                            </div>
                          </div>
                        ))}
                        <div ref={messagesEndRef} />
                      </div>
                      <form onSubmit={handleSendMessage} className="mt-4 flex gap-2">
                        <Input
                          value={newMessage}
                          onChange={(e) => setNewMessage(e.target.value)}
                          placeholder="Type a message..."
                          className="flex-1"
                        />
                        <Button type="submit" size="icon"><Send className="h-5 w-5" /></Button>
                      </form>
                    </>
                  )}
                </div>
              ) : (
                <div>
                  {isConversationsLoading ? (
                    <div className="flex items-center justify-center p-8"><Loader2 className="h-8 w-8 animate-spin" /></div>
                  ) : conversations.length > 0 ? (
                    <ul className="divide-y dark:divide-slate-700">
                      {conversations.map(convo => (
                        <li key={convo.id} onClick={() => setActiveConversation(convo.id)} className="p-4 hover:bg-slate-100 dark:hover:bg-slate-700/50 cursor-pointer flex items-center gap-4">
                          <Avatar className="h-12 w-12">
                            <AvatarImage src={convo.otherParticipant?.profile_picture_url} />
                            <AvatarFallback>
                              {convo.otherParticipant?.first_name?.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-semibold">{convo.otherParticipant?.first_name} {convo.otherParticipant?.surname}</p>
                            <p className="text-sm text-slate-500 dark:text-slate-400">Start chatting...</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <div className="text-center p-8 text-slate-500 dark:text-slate-400">
                      <Users className="h-12 w-12 mx-auto mb-4" />
                      <p>No conversations yet.</p>
                      <p className="text-sm">Start a chat from the alumni directory.</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ChatWidget;