import { useBidirectionalScroll, UseBidirectionalScrollReturn } from "@/Hooks/useBidirectionalScroll";
import { markConversationAsRead } from "@/Services/messageStatus";
import { chatApi, useGetConversationsInfiniteQuery } from "@/store/features/chat/chatApi";
import { userApi } from "@/store/features/users/usersApi";
import { useAppDispatch } from "@/store/hooks";
import { RootState } from "@/store/store";
import { Conversation, Message, MessageStatus, User, UserResource } from "@/types/model";
import { router, usePage } from "@inertiajs/react";
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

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
interface ConversationsType {
    data: Conversation[];
    add: (conversationId: number) => void;
    remove: (conversationId: number) => void;
    updateStatusByUser: (user: User, status: boolean) => void;
    updateLastMessage: (conversationId: number, lastMessage: Message) => void;
    updateConversationDetails: (conversationId: number, details: { name?: string; avatar?: string }) => void;
    updateCache: (updater: (conversation: Conversation | undefined) => void) => void;
}

interface ChatContextType {
    conversations: ConversationsType;
    currentConversation: {
        id: number;
        setId: React.Dispatch<React.SetStateAction<number>>;
        data?: Conversation;
    };
    messages: MessagesType;
    typing: {
        users: { [conversationId: number]: UserResource[] };
        handle: (isTyping: boolean) => void;
        setUsers: React.Dispatch<React.SetStateAction<{ [conversationId: number]: UserResource[] }>>;
        updateStatus: (status: TypingStatus) => void;
    };
    onlineUsers: OnlineStatus;
    presenceActions: {
        setInitial: (users: User[]) => void;
        userJoined: (user: User) => void;
        userLeft: (user: User) => void;
    };
}
type OnlineStatus = { [userId: number]: boolean };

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

    const [onlineUsers, setOnlineUsers] = useState<OnlineStatus>({});

    const dispatch = useAppDispatch();

    const [currentConversationId, setCurrentConversationId] = useState<number>(() => {
        const conversationId = url.split("/").pop();
        return +conversationId!;
    });

    const { data: conversationsResponse } = useGetConversationsInfiniteQuery({ skip: true });
    const conversations: Conversation[] = useMemo(
        () => conversationsResponse?.pages?.flatMap((page) => page.data) ?? [],
        [conversationsResponse],
    );

    const messages = useBidirectionalScroll<Message>({
        url: route("api.v1.read.conversations.messages.index", {
            conversation: currentConversationId,
        }),
        transformData: (messages) => messages.reverse(),
        initialParams: {
            limit: 20,
        },
        searchMode: "jumpToMatch",
    });

    useEffect(() => {
        if (currentConversationId) {
            messages.reset();
        }
    }, [currentConversationId]);

    const handleMarkAsRead = (lastVisibleMessageId: number) => {
        if (!currentConversationId || !user) return;

        markConversationAsRead(currentConversationId, lastVisibleMessageId);

        messages.setData((prev) =>
            prev.map((m) =>
                m.id <= lastVisibleMessageId && m.sender.id !== user.id ? { ...m, status: MessageStatus.READ } : m,
            ),
        );
    };

    const addConversations = (conversationId: number) => {
        dispatch(chatApi.util.invalidateTags(["Conversations", "ConversationIDs"]));
    };

    const updateConversationDetails = (conversationId: number, details: { name?: string; avatar?: string }) => {
        dispatch(chatApi.util.invalidateTags(["Conversations", "ConversationIDs"]));
    };

    const removeConversation = (conversationId: number) => {
        dispatch(
            chatApi.util.invalidateTags([
                "Conversations",
                { type: "Participants", id: conversationId },
                "ConversationIDs",
            ]),
        );
        dispatch(userApi.util.invalidateTags(["Users"]));

        if (currentConversationId === conversationId) {
            router.visit(route("conversations.index"));
            setCurrentConversationId(NaN);
            messages.setData([]);
        }
    };

    const updateConversationStatusByUser = useCallback((user: User, status: boolean) => {
        dispatch((dispatch, getState) => {
            const state = getState() as RootState;
            const cacheEntries = state[chatApi.reducerPath].queries;

            for (const key in cacheEntries) {
                const entry = cacheEntries[key];
                if (entry?.endpointName === "getConversations") {
                    dispatch(
                        chatApi.util.updateQueryData("getConversations", entry.originalArgs, (draft) => {
                            draft.pages.forEach((page) => {
                                page.data.forEach((conv: Conversation) => {
                                    if (conv.participants?.some((p) => p.id === user.id)) {
                                        conv.is_online = status;
                                        conv.last_seen = user.last_seen;
                                    }
                                });
                            });
                        }),
                    );
                }
            }
        });
    }, []);

    const updateConversationLastMessage = useCallback((conversationId: number, lastMessage: Message) => {
        dispatch((dispatch, getState) => {
            const state = getState() as RootState;
            const cacheEntries = state[chatApi.reducerPath].queries;

            for (const key in cacheEntries) {
                const entry = cacheEntries[key];
                if (entry?.endpointName === "getConversations") {
                    dispatch(
                        chatApi.util.updateQueryData("getConversations", entry.originalArgs, (draft) => {
                            const content = lastMessage.content || "[File Attachment]";
                            const conversation = draft.pages
                                .flatMap((p) => p.data)
                                .find((c) => c.id === conversationId) as Conversation;
                            if (conversation) {
                                conversation.last_message = { id: lastMessage.id, content: content };
                            }
                        }),
                    );
                }
            }
        });
    }, []);

    const addMessages = (newMessages: Message[]) => {
        const finallNewMessages = newMessages.filter((newMsg) => newMsg.conversation_id === currentConversationId);
        messages.setData((prev) => {
            const uniqueNewMessages = finallNewMessages.filter(
                (newMsg) => !prev.some((prevMsg) => prevMsg.id === newMsg.id),
            );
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
        setTypingUsers((prev) => {
            const conversation = conversations.find((c) => c.id === conversationId);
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

    const updateConversationCache = useCallback(
        (updater: (conversation: Conversation | undefined) => void) => {
            dispatch((dispatch, getState) => {
                const state = getState();
                const cacheEntries = state[chatApi.reducerPath].queries ?? {};

                Object.values(cacheEntries).forEach((entry: any) => {
                    if (entry?.endpointName !== "getConversations") return;

                    dispatch(
                        chatApi.util.updateQueryData("getConversations", entry.originalArgs, (draft) => {
                            const conversation = draft.pages
                                .flatMap((p: { data: Conversation[] }) => p.data)
                                .find((c) => c.id === currentConversationId);

                            updater(conversation);
                        }),
                    );
                });
            });
        },
        [currentConversationId],
    );

    const setInitialOnlineUsers = useCallback((users: User[]) => {
        const statusMap: OnlineStatus = {};
        users.forEach((user) => {
            statusMap[user.id] = true;
        });
        setOnlineUsers(statusMap);
    }, []);

    const addUserOnline = useCallback((user: User) => {
        setOnlineUsers((prev) => ({ ...prev, [user.id]: true }));
    }, []);

    const removeUserOnline = useCallback((user: User) => {
        dispatch((dispatch, getState) => {
            const state = getState();
            const { queries } = state[chatApi.reducerPath];

            for (const key in queries) {
                const entry = queries[key];
                if (entry?.endpointName === "getConversations" && entry.status === "fulfilled") {
                    dispatch(
                        chatApi.util.updateQueryData("getConversations", entry.originalArgs, (draft) => {
                            draft.pages.forEach((page) => {
                                const conversation = page.data.find(
                                    (c) => !c.is_group && c.participants.some((p) => p.id === user.id),
                                );
                                if (conversation) {
                                    conversation.is_online = false;
                                    conversation.last_seen = new Date().toISOString();
                                }
                            });
                        }),
                    );
                }
            }
        });

        setOnlineUsers((prev) => {
            const newStatus = { ...prev };
            delete newStatus[user.id];
            return newStatus;
        });
    }, []);

    return (
        <ChatContext.Provider
            value={{
                conversations: {
                    data: conversations,
                    add: addConversations,
                    remove: removeConversation,
                    updateStatusByUser: updateConversationStatusByUser,
                    updateLastMessage: updateConversationLastMessage,
                    updateConversationDetails: updateConversationDetails,
                    updateCache: updateConversationCache,
                },
                currentConversation: {
                    id: currentConversationId,
                    setId: setCurrentConversationId,
                    data: conversations.find((c) => c.id === currentConversationId),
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
                onlineUsers,
                presenceActions: {
                    setInitial: setInitialOnlineUsers,
                    userJoined: addUserOnline,
                    userLeft: removeUserOnline,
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
