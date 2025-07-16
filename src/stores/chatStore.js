import { create } from 'zustand';
import { supabase } from '@/lib/customSupabaseClient';

export const useChatStore = create((set, get) => ({
  conversations: [],
  activeConversationId: null,
  messages: [],
  isWidgetOpen: false,
  isConversationsLoading: false,
  isMessagesLoading: false,

  openWidget: () => set({ isWidgetOpen: true }),
  closeWidget: () => set({ isWidgetOpen: false, activeConversationId: null }),
  toggleWidget: () => set(state => ({ isWidgetOpen: !state.isWidgetOpen })),

  fetchConversations: async (userId) => {
    set({ isConversationsLoading: true });
    const { data, error } = await supabase
      .from('conversations')
      .select('*, participants:alumni(id, first_name, surname, profile_picture_url)')
      .contains('participant_ids', [userId]);

    if (error) {
      console.error('Error fetching conversations:', error);
      set({ isConversationsLoading: false });
      return;
    }

    const conversationsWithDetails = data.map(convo => {
      const otherParticipant = convo.participants.find(p => p.id !== userId);
      return { ...convo, otherParticipant };
    });

    set({ conversations: conversationsWithDetails, isConversationsLoading: false });
  },

  setActiveConversation: async (conversationId) => {
    set({ activeConversationId: conversationId, isMessagesLoading: true, messages: [] });
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('conversation_id', conversationId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
      set({ isMessagesLoading: false });
      return;
    }
    set({ messages: data, isMessagesLoading: false });
  },

  sendMessage: async (content) => {
    const { activeConversationId } = get();
    const { data: { user } } = await supabase.auth.getUser();

    if (!activeConversationId || !user) return;

    const { data, error } = await supabase
      .from('messages')
      .insert([{ conversation_id: activeConversationId, sender_id: user.id, content }])
      .select();

    if (error) {
      console.error('Error sending message:', error);
    }
  },

  startConversation: async (otherUser) => {
    const { data: { user: currentUser } } = await supabase.auth.getUser();
    if (!currentUser) return;

    const participantIds = [currentUser.id, otherUser.id].sort();

    let { data: existingConversation, error: fetchError } = await supabase
      .from('conversations')
      .select('*, participants:alumni(id, first_name, surname, profile_picture_url)')
      .contains('participant_ids', participantIds)
      .limit(1)
      .single();

    if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116: no rows found
      console.error('Error finding conversation:', fetchError);
      return;
    }

    if (existingConversation) {
      const otherParticipant = existingConversation.participants.find(p => p.id !== currentUser.id);
      set(state => ({
        conversations: state.conversations.some(c => c.id === existingConversation.id) ? state.conversations : [ { ...existingConversation, otherParticipant }, ...state.conversations],
        activeConversationId: existingConversation.id,
        isWidgetOpen: true,
      }));
      get().setActiveConversation(existingConversation.id);
    } else {
      const { data: newConversation, error: createError } = await supabase
        .from('conversations')
        .insert({ participant_ids: participantIds })
        .select()
        .single();

      if (createError) {
        console.error('Error creating conversation:', createError);
        return;
      }
      
      const otherParticipant = {
        id: otherUser.id,
        first_name: otherUser.firstName || otherUser.first_name,
        surname: otherUser.surname,
        profile_picture_url: otherUser.profile_picture_url || otherUser.avatar
      };

      set(state => ({
        conversations: [{ ...newConversation, otherParticipant, participants: [otherParticipant] }, ...state.conversations],
        activeConversationId: newConversation.id,
        isWidgetOpen: true,
      }));
      get().setActiveConversation(newConversation.id);
    }
  },

  subscribeToMessages: (conversationId) => {
    const subscription = supabase
      .channel(`messages:${conversationId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `conversation_id=eq.${conversationId}` },
        (payload) => {
          set(state => ({ messages: [...state.messages, payload.new] }));
        }
      )
      .subscribe();

    return subscription;
  },
}));