// resources/js/Context/ChatContext.tsx

import React, { createContext, useState, useContext, ReactNode } from "react";
import axios from "axios";
import { Conversation, Message, User } from "@/types/model";
import { PaginatedData } from "@/types";
import { usePage } from "@inertiajs/react";

interface FetchMessagesOptions {
    startPage?: number;
    conversationId: number;
}

interface ChatContextProps {
    // Conversations
    conversations: Conversation[];
    setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>;
    addConversations: (newConversations: Conversation[]) => void;
    updateConversationStatusByUser: (userId: number, isOnline: boolean) => void;
    currentConversationId: number | null;
    setCurrentConversationId: React.Dispatch<
        React.SetStateAction<number | null>
    >;

    // Messages
    messages: Message[];
    setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
    addMessages: (newMessages: Message[]) => void;
    addMessagesAtStart: (newMessages: Message[]) => void;
    replaceMessage: (tempId: string | number, newMessage: Message) => void;
    removeMessage: (messageId: string | number) => void;
    getMessageById: (messageId: string | number) => Message | undefined;

    isLoading: boolean;
    fetchOlderMessages: (options: FetchMessagesOptions) => Promise<void>;
    initialFetchMessages: (conversationId: number) => Promise<void>;
    hasMorePages: boolean;

    // Typing Users
    typingUsers: { [conversationId: number]: User[] };
    handleTyping: (conversationId: number, isTyping: boolean) => void;
    setTypingUsers: React.Dispatch<
        React.SetStateAction<{ [conversationId: number]: User[] }>
    >;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
    // Conversations state
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [currentConversationId, setCurrentConversationId] = useState<
        number | null
    >(null);

    // Messages state
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMorePages, setHasMorePages] = useState(true);

    // Typing Users state
    const [typingUsers, setTypingUsers] = useState<{
        [conversationId: number]: User[];
    }>({});

    const { user } = usePage().props.auth;

    // --- Conversations Functions ---

    const addConversations = (newConversations: Conversation[]) => {
        setConversations((prevConversations) => {
            const uniqueNewConversations = newConversations.filter(
                (newConversation) =>
                    !prevConversations.some(
                        (prevConversation) =>
                            prevConversation.id === newConversation.id
                    )
            );
            return [...prevConversations, ...uniqueNewConversations];
        });
    };

    const updateConversationStatusByUser = (
        userId: number,
        isOnline: boolean
    ) => {
        setConversations((prevConversations) =>
            prevConversations.map((conversation) => {
                const isUserInConversation = conversation.participants.some(
                    (participant) => participant.id === userId
                );

                return isUserInConversation
                    ? { ...conversation, is_online: isOnline }
                    : conversation;
            })
        );
    };

    // --- Messages Functions ---

    const addMessages = (newMessages: Message[]) => {
        setMessages((prevMessages) => {
            const uniqueNewMessages = newMessages.filter(
                (newMsg) =>
                    !prevMessages.some((prevMsg) => prevMsg.id === newMsg.id)
            );
            return [...prevMessages, ...uniqueNewMessages];
        });
    };

    const addMessagesAtStart = (newMessages: Message[]) => {
        setMessages((prevMessages) => {
            const uniqueNewMessages = newMessages.filter(
                (newMsg) =>
                    !prevMessages.some((prevMsg) => prevMsg.id === newMsg.id)
            );
            return [...uniqueNewMessages, ...prevMessages];
        });
    };

    const replaceMessage = (tempId: string | number, newMessage: Message) => {
        setMessages((prevMessages) =>
            prevMessages.map((msg) => (msg.id === tempId ? newMessage : msg))
        );
    };

    const removeMessage = (messageId: string | number) => {
        setMessages((prevMessages) =>
            prevMessages.filter((msg) => msg.id !== messageId)
        );
    };

    const getMessageById = (messageId: string | number) => {
        return messages.find((msg) => msg.id === messageId);
    };

    const fetchOlderMessages = async (options: FetchMessagesOptions) => {
        const { startPage = currentPage, conversationId } = options;

        if (isLoading || !hasMorePages) return;

        setIsLoading(true);
        try {
            const response = await axios.get(
                route("conversations.messages.index", {
                    conversation: conversationId,
                }),
                {
                    params: { page: startPage },
                }
            );

            const paginatedData: PaginatedData<Message> = response.data;
            const newMessages: Message[] = paginatedData.data;

            if (newMessages && newMessages.length > 0) {
                addMessagesAtStart(newMessages.reverse());
            }

            const lastPage = paginatedData.last_page;
            const currentPageFromResponse = paginatedData.current_page;

            if (currentPageFromResponse >= lastPage) {
                setHasMorePages(false);
            } else {
                setCurrentPage(currentPageFromResponse + 1);
            }
        } catch (error) {
            console.error("Error fetching messages:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const initialFetchMessages = async (conversationId: number) => {
        resetMessages();
        await fetchOlderMessages({ conversationId, startPage: 1 });
    };

    const resetMessages = () => {
        setMessages([]);
        setCurrentPage(1);
        setHasMorePages(true);
    };

    // --- Typing Users Functions ---

    const handleTyping = (conversationId: number, isTyping: boolean) => {
        if (!user) return;

        window.Echo.private(`conversation.${conversationId}`).whisper(
            "typing",
            {
                user_id: user.id,
                isTyping,
            }
        );
    };
    return (
        <ChatContext.Provider
            value={{
                // Conversations
                conversations,
                setConversations,
                addConversations,
                updateConversationStatusByUser,
                currentConversationId,
                setCurrentConversationId,

                // Messages
                messages,
                setMessages,
                addMessages,
                removeMessage,
                replaceMessage,
                addMessagesAtStart,
                getMessageById,
                isLoading,
                fetchOlderMessages,
                initialFetchMessages,
                hasMorePages,

                // Typing Users
                typingUsers,
                handleTyping,
                setTypingUsers,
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
