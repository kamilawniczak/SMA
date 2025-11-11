import { useBidirectionalScroll, UseBidirectionalScrollReturn } from "@/Hooks/useBidirectionalScroll";
import { usePaginatedData, UsePaginatedDataReturn } from "@/Hooks/usePaginatedData";
import { markConversationAsRead } from "@/Services/messageStatus";
import { Conversation, Message, MessageStatus, UserResource } from "@/types/model";
import { router, usePage } from "@inertiajs/react";
import axios from "axios";
import { createContext, ReactNode, useContext, useEffect, useState } from "react";

interface TypingStatus {
    conversationId: number;
    userId: number;
    isTyping: boolean;
}

export type DirectionType = "older" | "newer";

interface MessagesType extends UseBidirectionalScrollReturn<Message> {
    add: (newMessages: Message[]) => void;
    remove: (messageId: string | number) => void;
    replace: (id: number, newMessage: Message) => void;
    getById: (messageId: string | number) => Message | undefined;
    markAsRead: (lastVisibleMessageId: number) => void;
}
interface ConversationsType extends UsePaginatedDataReturn<Conversation> {
    add: (newConversations: Conversation[]) => void;
    remove: (conversationId: number) => void;
    updateStatusByUser: (userId: number, status: boolean) => void;
    updateLastMessage: (conversationId: number, lastMessage: Message) => void;
    updateConversationDetails: (conversationId: number, details: { name?: string; avatar?: string }) => void;
    listAllIds: number[];
}

interface ChatContextType {
    conversations: ConversationsType;
    currentConversation: {
        id: number;
        setId: React.Dispatch<React.SetStateAction<number>>;
    };
    messages: MessagesType;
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
    const conversations = usePaginatedData<Conversation>({
        url: route("api.conversations.index"),
    });

    //     const { data: conversationsResponse } = useGetConversationsInfiniteQuery({});

    // const conversations = useMemo(
    //     () => conversationsResponse?.pages?.flatMap((page) => page.data) ?? [],
    //     [conversationsResponse],

    const messages = useBidirectionalScroll<Message>({
        url: route("api.conversations.messages.index", {
            conversation: currentConversationId,
        }),
        transformData: (messages) => messages.reverse(),
        initialParams: {
            limit: 20,
        },
        searchMode: "jumpToMatch",
    });

    useEffect(() => {
        const newConversationId = +url.split("/").pop()!;
        if (!isNaN(newConversationId) && newConversationId !== currentConversationId) {
            setCurrentConversationId(newConversationId);
        }
    }, [url, currentConversationId]);

    useEffect(() => {
        if (currentConversationId) {
            messages.reset();
        }
    }, [currentConversationId]);

    useEffect(() => {
        fetchAllConversationIds();
        initialFetchConversations();
    }, []);

    const handleMarkAsRead = (lastVisibleMessageId: number) => {
        if (!currentConversationId || !user) return;

        markConversationAsRead(currentConversationId, lastVisibleMessageId);

        messages.setData((prev) =>
            prev.map((m) =>
                m.id <= lastVisibleMessageId && m.sender.id !== user.id ? { ...m, status: MessageStatus.READ } : m,
            ),
        );
    };

    function initialFetchConversations() {
        conversations.resetData();
        conversations.fetchData({ page: 1 });
    }

    async function fetchAllConversationIds() {
        try {
            const response = await axios.get(route("api.conversations.index"), {
                params: { ids_only: true },
            });
            setAllConversationIds(response.data);
        } catch (error) {
            console.error("Error fetching all conversation IDs:", error);
        }
    }

    const addConversations = (newConversations: Conversation[]) => {
        setAllConversationIds((prev) => [...prev, ...newConversations.map((c) => c.id)]);
        conversations.setData((prevConversations) => {
            const uniqueNewConversations = newConversations.filter(
                (newConv) => !prevConversations.some((prevConv) => prevConv.id === newConv.id),
            );
            return [...uniqueNewConversations, ...prevConversations];
        });
    };

    const updateConversationDetails = (conversationId: number, details: { name?: string; avatar?: string }) => {
        conversations.setData((prev) =>
            prev.map((conv) => {
                if (conv.id === conversationId) {
                    return {
                        ...conv,
                        ...details,
                    };
                }
                return conv;
            }),
        );
    };

    const removeConversation = (conversationId: number) => {
        conversations.setData((prev) => prev.filter((conv) => conv.id !== conversationId));

        if (currentConversationId === conversationId) {
            router.visit(route("conversations.index"));
            setCurrentConversationId(NaN);
            messages.setData([]);
        }
    };

    const updateConversationStatusByUser = (userId: number, isOnline: boolean) => {
        conversations.setData((prev) =>
            prev.map((conv) => {
                const isUserInConv = conv.participants.some((p) => p.id === userId);
                return isUserInConv ? { ...conv, is_online: isOnline } : conv;
            }),
        );
    };

    const updateConversationLastMessage = (conversationId: number, lastMessage: Message) => {
        let content = lastMessage.content || "[File Attachment]";

        conversations.setData((prev) =>
            prev.map((conv) => (conv.id === conversationId ? { ...conv, last_message: content } : conv)),
        );
    };

    const addMessages = (newMessages: Message[]) => {
        messages.setData((prev) => {
            const uniqueNewMessages = newMessages.filter((newMsg) => !prev.some((prevMsg) => prevMsg.id === newMsg.id));
            return [...prev, ...uniqueNewMessages];
        });
    };

    const replaceMessage = (id: number, newMessage: Message) => {
        messages.setData((prev) => prev.map((msg) => (msg.id === id ? newMessage : msg)));
    };

    const removeMessage = (messageId: string | number) => {
        messages.setData((prev) => prev.filter((msg) => msg.id !== messageId));
    };

    const getMessageById = (messageId: string | number) => {
        return messages.data.find((msg) => msg.id === messageId);
    };

    const handleTyping = (isTyping: boolean) => {
        if (!currentConversationId || !user) return;
        window.Echo.private(`conversation.${currentConversationId}`).whisper("typing", {
            user_id: user.id,
            isTyping,
        });
    };

    const updateTypingStatus = ({ conversationId, userId, isTyping }: TypingStatus) => {
        console.log(conversations.data);
        setTypingUsers((prev) => {
            const conversation = conversations.data.find((c) => c.id === conversationId);
            console.log(conversationId, isTyping, prev, conversation, conversations.data);
            if (!conversation) return prev;

            const typingUser = conversation.participants.find((p) => p.id === userId);
            if (!typingUser) return prev;

            const currentTyping = prev[conversationId] ?? [];
            const userExists = currentTyping.some((u) => u.id === userId);

            if (isTyping && !userExists) {
                return { ...prev, [conversationId]: [...currentTyping, typingUser] };
            }

            if (!isTyping && userExists) {
                return { ...prev, [conversationId]: currentTyping.filter((u) => u.id !== userId) };
            }

            return prev;
        });
    };

    return (
        <ChatContext.Provider
            value={{
                conversations: {
                    ...conversations,
                    add: addConversations,
                    remove: removeConversation,
                    updateStatusByUser: updateConversationStatusByUser,
                    updateLastMessage: updateConversationLastMessage,
                    updateConversationDetails: updateConversationDetails,
                    listAllIds: allConversationIds,
                },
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
                    markAsRead: handleMarkAsRead,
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
