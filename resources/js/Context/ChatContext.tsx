// resources/js/Context/ChatContext.tsx

import React, {
    createContext,
    useState,
    useContext,
    ReactNode,
    useEffect,
} from "react";
import axios from "axios";
import { Conversation, Message, User, UserResource } from "@/types/model";
import { PaginatedData } from "@/types";
import { usePage } from "@inertiajs/react";

interface FetchMessagesOptions {
    startPage?: number;
}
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
    updateConversationLastMessage: (
        conversationId: number,
        lastMessage: Message
    ) => void;

    // Messages
    messages: Message[];
    setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
    addMessages: (newMessages: Message[]) => void;
    addMessagesAtStart: (newMessages: Message[]) => void;
    replaceMessage: (id: number, newMessage: Message) => void;
    removeMessage: (messageId: string | number) => void;
    getMessageById: (messageId: string | number) => Message | undefined;

    isLoading: boolean;
    fetchOlderMessages: (options?: FetchMessagesOptions) => Promise<void>;
    initialFetchMessages: () => Promise<void>;
    hasMorePages: boolean;

    // Typing Users
    typingUsers: { [conversationId: number]: UserResource[] };
    setTypingUsers: React.Dispatch<
        React.SetStateAction<{ [conversationId: number]: UserResource[] }>
    >;
    handleTyping: (isTyping: boolean) => void;
    updateTypingStatus: ({
        conversationId,
        userId,
        isTyping,
    }: TypingStatus) => void;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const ChatProvider = ({ children }: { children: ReactNode }) => {
    const {
        url,
        props: {
            auth: { user },
        },
    } = usePage();

    // Conversations state
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [currentConversationId, setCurrentConversationId] = useState<number>(
        () => {
            const conversationId = url.split("/").pop();
            return +conversationId!;
        }
    );

    // Messages state
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMorePages, setHasMorePages] = useState(true);

    // Typing Users state
    const [typingUsers, setTypingUsers] = useState<{
        [conversationId: number]: UserResource[];
    }>({});

    useEffect(() => {
        initialFetchMessages();
    }, [currentConversationId]);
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

    const updateConversationLastMessage = (
        conversationId: number,
        lastMessage: Message
    ) => {
        const content =
            lastMessage.content ||
            (lastMessage.files?.length ? "[File Attachment]" : "");
        setConversations((prevConversations) =>
            prevConversations.map((conv) =>
                conv.id === conversationId
                    ? { ...conv, last_message: content }
                    : conv
            )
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

    const replaceMessage = (id: number, newMessage: Message) => {
        setMessages((prevMessages) =>
            prevMessages.map((msg) => (msg.id === id ? newMessage : msg))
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

    const fetchOlderMessages = async (options?: FetchMessagesOptions) => {
        const { startPage = currentPage } = options || {};
        if (isLoading || !hasMorePages || !currentConversationId) {
            return;
        }

        setIsLoading(true);
        try {
            const response = await axios.get(
                route("conversations.messages.index", {
                    conversation: currentConversationId,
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

    const initialFetchMessages = async () => {
        resetMessages();
        await fetchOlderMessages({ startPage: 1 });
    };

    const resetMessages = () => {
        setMessages([]);
        setCurrentPage(1);
        setHasMorePages(true);
        setTypingUsers({});
    };

    const handleTyping = (isTyping: boolean) => {
        if (!currentConversationId) return;

        window.Echo.private(`conversation.${currentConversationId}`).whisper(
            "typing",
            {
                user_id: user.id,
                isTyping,
            }
        );
    };
    const updateTypingStatus = ({
        conversationId,
        userId,
        isTyping,
    }: TypingStatus) => {
        setTypingUsers((prev) => {
            const conversation = conversations.find(
                (c) => c.id === conversationId
            );
            if (!conversation) return prev;

            const typingUser = conversation.participants.find(
                (p) => p.id === userId
            );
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
                    [conversationId]: currentTypingUsers.filter(
                        (u) => u.id !== userId
                    ),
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
                addConversations,
                updateConversationStatusByUser,
                currentConversationId,
                setCurrentConversationId,
                updateConversationLastMessage,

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
