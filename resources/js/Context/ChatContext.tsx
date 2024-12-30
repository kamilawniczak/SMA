import { usePaginatedData } from "@/Hooks/usePaginatedData";
import { Conversation, Message, UserResource } from "@/types/model";
import { router, usePage } from "@inertiajs/react";
import axios from "axios";
import React, { createContext, ReactNode, useContext, useEffect, useState } from "react";

interface TypingStatus {
    conversationId: number;
    userId: number;
    isTyping: boolean;
}

interface ChatContextProps {
    // Conversations
    conversations: Conversation[];
    setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>;
    addConversations: (newConversations: Conversation[]) => void;
    updateConversationStatusByUser: (userId: number, isOnline: boolean) => void;
    currentConversationId: number;
    setCurrentConversationId: React.Dispatch<React.SetStateAction<number>>;
    updateConversationLastMessage: (conversationId: number, lastMessage: Message) => void;
    allConversationIds: number[];
    fetchMoreConversations: (additionalParams?: Record<string, any>) => Promise<void>;
    hasMoreConversations: boolean;
    resetConversations: () => void;
    removeConversation: (conversationId: number) => void;

    // Messages
    messages: Message[];
    setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
    addMessages: (newMessages: Message[]) => void;
    replaceMessage: (id: number, newMessage: Message) => void;
    removeMessage: (messageId: string | number) => void;
    getMessageById: (messageId: string | number) => Message | undefined;
    fetchOlderMessages: (additionalParams?: Record<string, any>) => Promise<void>;
    hasMoreMessages: boolean;

    // Typing Users
    typingUsers: { [conversationId: number]: UserResource[] };
    setTypingUsers: React.Dispatch<React.SetStateAction<{ [conversationId: number]: UserResource[] }>>;
    handleTyping: (isTyping: boolean) => void;
    updateTypingStatus: ({ conversationId, userId, isTyping }: TypingStatus) => void;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
    const {
        url,
        props: {
            auth: { user },
        },
    } = usePage();

    const [typingUsers, setTypingUsers] = useState<{
        [conversationId: number]: UserResource[];
    }>({});

    const [allConversationIds, setAllConversationIds] = useState<number[]>([]);
    const [currentConversationId, setCurrentConversationId] = useState<number>(() => {
        const conversationId = url.split("/").pop();
        return +conversationId!;
    });
    const {
        data: conversations,
        setData: setConversations,
        isLoading: isConversationsLoading,
        hasMorePages: hasMoreConversations,
        fetchData: fetchMoreConversations,
        resetData: resetConversations,
    } = usePaginatedData<Conversation>({
        url: route("api.conversations.index"),
    });
    const {
        data: messages,
        setData: setMessages,
        isLoading: isMessagesLoading,
        hasMorePages: hasMoreMessages,
        fetchData: fetchOlderMessages,
        resetData: resetMessages,
    } = usePaginatedData<Message>({
        url: route("api.conversations.messages.index", {
            conversation: currentConversationId,
        }),
        combineData: (oldData, newData) => [...newData, ...oldData],
        transformData: (data) => data.reverse(),
    });

    useEffect(() => {
        const newConversationId = +url.split("/").pop()!;

        if (newConversationId !== currentConversationId) {
            setCurrentConversationId(newConversationId);
        }
    }, [url, currentConversationId]);

    useEffect(() => {
        initialFetchMessages();
    }, [currentConversationId]);
    useEffect(() => {
        fetchAllConversationIds();
        initialFetchConversations();
    }, []);

    function initialFetchMessages() {
        if (!currentConversationId) return;
        resetMessages();
        fetchOlderMessages({ page: 1 });
    }
    function initialFetchConversations() {
        resetConversations();
        fetchMoreConversations({ page: 1 });
    }

    async function fetchAllConversationIds() {
        try {
            const response = await axios.get(route("api.conversations.index"), {
                params: { ids_only: true },
            });
            const ids = response.data;

            setAllConversationIds(ids);
        } catch (error) {
            console.error("Error fetching all conversation IDs:", error);
        }
    }

    const addConversations = (newConversations: Conversation[]) => {
        setConversations((prevConversations) => {
            const uniqueNewConversations = newConversations.filter(
                (newConversation) =>
                    !prevConversations.some((prevConversation) => prevConversation.id === newConversation.id),
            );
            return [...prevConversations, ...uniqueNewConversations];
        });
    };
    const removeConversation = (conversationId: number) => {
        setConversations((prevConversations) =>
            prevConversations.filter((conversation) => conversation.id !== conversationId),
        );

        if (currentConversationId === conversationId) {
            router.visit(route("conversations.index"));

            setCurrentConversationId(NaN);
            setMessages([]);
        }
    };

    const updateConversationStatusByUser = (userId: number, isOnline: boolean) => {
        setConversations((prevConversations) =>
            prevConversations.map((conversation) => {
                const isUserInConversation = conversation.participants.some((participant) => participant.id === userId);

                return isUserInConversation ? { ...conversation, is_online: isOnline } : conversation;
            }),
        );
    };
    const updateConversationLastMessage = (conversationId: number, lastMessage: Message) => {
        const content = lastMessage.content || (lastMessage.files?.length ? "[File Attachment]" : "");
        setConversations((prevConversations) =>
            prevConversations.map((conv) => (conv.id === conversationId ? { ...conv, last_message: content } : conv)),
        );
    };

    // --- Messages Functions ---

    const addMessages = (newMessages: Message[]) => {
        setMessages((prevMessages) => {
            const uniqueNewMessages = newMessages.filter(
                (newMsg) => !prevMessages.some((prevMsg) => prevMsg.id === newMsg.id),
            );
            return [...prevMessages, ...uniqueNewMessages];
        });
    };

    const replaceMessage = (id: number, newMessage: Message) => {
        setMessages((prevMessages) => prevMessages.map((msg) => (msg.id === id ? newMessage : msg)));
    };

    const removeMessage = (messageId: string | number) => {
        setMessages((prevMessages) => prevMessages.filter((msg) => msg.id !== messageId));
    };

    const getMessageById = (messageId: string | number) => {
        return messages.find((msg) => msg.id === messageId);
    };

    const handleTyping = (isTyping: boolean) => {
        if (!currentConversationId) return;

        window.Echo.private(`conversation.${currentConversationId}`).whisper("typing", {
            user_id: user.id,
            isTyping,
        });
    };
    const updateTypingStatus = ({ conversationId, userId, isTyping }: TypingStatus) => {
        setTypingUsers((prev) => {
            const conversation = conversations.find((c) => c.id === conversationId);
            if (!conversation) return prev;

            const typingUser = conversation.participants.find((p) => p.id === userId);
            if (!typingUser) return prev;

            const currentTypingUsers = prev[conversationId] ?? [];
            const userExists = currentTypingUsers.some((u) => u.id === userId);

            if (isTyping && !userExists) {
                return {
                    ...prev,
                    [conversationId]: [...currentTypingUsers, typingUser],
                };
            }

            if (!isTyping && userExists) {
                return {
                    ...prev,
                    [conversationId]: currentTypingUsers.filter((u) => u.id !== userId),
                };
            }

            return prev;
        });
    };
    return (
        <ChatContext.Provider
            value={{
                // Conversations
                conversations,
                setConversations,
                fetchMoreConversations,
                hasMoreConversations,
                addConversations,
                updateConversationStatusByUser,
                currentConversationId,
                setCurrentConversationId,
                updateConversationLastMessage,
                allConversationIds,
                resetConversations,
                removeConversation,

                // Messages
                messages,
                setMessages,
                addMessages,
                removeMessage,
                replaceMessage,
                getMessageById,
                fetchOlderMessages,
                hasMoreMessages,

                // Typing Users
                typingUsers,
                handleTyping,
                setTypingUsers,
                updateTypingStatus,
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = (): ChatContextProps => {
    const context = useContext(ChatContext);
    if (context === undefined) {
        throw new Error("useChat must be used within a ChatProvider");
    }
    return context;
};
