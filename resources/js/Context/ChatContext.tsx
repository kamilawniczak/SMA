import { useBidirectionalInfiniteScroll } from "@/Hooks/useBidirectionalInfiniteScroll";
import { usePaginatedData } from "@/Hooks/usePaginatedData";
import { Conversation, Message, UserResource } from "@/types/model";
import { router, usePage } from "@inertiajs/react";
import axios from "axios";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

interface TypingStatus {
    conversationId: number;
    userId: number;
    isTyping: boolean;
}

export type DirectionType = "older" | "newer";

interface ChatContextType {
    conversations: {
        data: Conversation[];
        add: (newConversations: Conversation[]) => void;
        updateStatus: (userId: number, isOnline: boolean) => void;
        updateLastMessage: (conversationId: number, lastMessage: Message) => void;
        remove: (conversationId: number) => void;
        reset: () => void;
        fetchMore: (additionalParams?: Record<string, any>) => Promise<void>;
        hasMore: boolean;
        allIds: number[];
    };

    currentConversation: {
        id: number;
        setId: React.Dispatch<React.SetStateAction<number>>;
    };

    messages: {
        data: Message[];
        setData: React.Dispatch<React.SetStateAction<Message[]>>;
        loadOlder: () => void;
        loadNewer: () => void;
        isLoading: boolean;
        reachedNewest: boolean;
        reachedOldest: boolean;
        direction: "older" | "newer" | null;
        add: (newMessages: Message[]) => void;
        remove: (messageId: string | number) => void;
        replace: (id: number, newMessage: Message) => void;
        getById: (messageId: string | number) => Message | undefined;
    };

    typing: {
        users: { [conversationId: number]: UserResource[] };
        handle: (isTyping: boolean) => void;
        setUsers: React.Dispatch<React.SetStateAction<{ [conversationId: number]: UserResource[] }>>;
        updateStatus: (status: TypingStatus) => void;
    };
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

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
    const messages = useBidirectionalInfiniteScroll<Message>({
        url: route("api.conversations.messages.index", {
            conversation: currentConversationId,
        }),
        transformData: (data) => data.reverse(),
    });

    useEffect(() => {
        const newConversationId = +url.split("/").pop()!;

        if (newConversationId !== currentConversationId) {
            setCurrentConversationId(newConversationId);
            messages.resetData();
        }
    }, [url]);

    useEffect(() => {
        fetchAllConversationIds();
        initialFetchConversations();
    }, []);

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
            messages.setData([]);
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
        messages.setData((prevMessages) => {
            const uniqueNewMessages = newMessages.filter(
                (newMsg) => !prevMessages.some((prevMsg) => prevMsg.id === newMsg.id),
            );
            return [...prevMessages, ...uniqueNewMessages];
        });
    };

    const replaceMessage = (id: number, newMessage: Message) => {
        messages.setData((prevMessages) => prevMessages.map((msg) => (msg.id === id ? newMessage : msg)));
    };

    const removeMessage = (messageId: string | number) => {
        messages.setData((prevMessages) => prevMessages.filter((msg) => msg.id !== messageId));
    };

    const getMessageById = (messageId: string | number) => {
        return messages.data.find((msg) => msg.id === messageId);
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

                currentConversation: {
                    id: currentConversationId,
                    setId: setCurrentConversationId,
                },

                messages: {
                    ...messages,
                    add: addMessages,
                    remove: removeMessage,
                    replace: replaceMessage,
                    getById: getMessageById,
                },

                typing: {
                    users: typingUsers,
                    handle: handleTyping,
                    setUsers: setTypingUsers,
                    updateStatus: updateTypingStatus,
                },
            }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (context === undefined) {
        throw new Error("useChat must be used within a ChatProvider");
    }
    return context;
};
