import { equal } from "@/lib/equal";
import { Conversation, Message, User } from "@/types/model";
import { usePage } from "@inertiajs/react";
import { createContext, ReactNode, useContext, useEffect, useRef } from "react";
import { useChat } from "./ChatContext";

interface SocketContextProps {}

const SocketContext = createContext<SocketContextProps | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
    const { user } = usePage().props.auth;
    const {
        currentConversationId,
        addMessages,
        setMessages,
        updateConversationStatusByUser,
        setTypingUsers,
        updateTypingStatus,
        updateConversationLastMessage,
        removeConversation,
        allConversationIds,
        addConversations,
        conversations,
    } = useChat();

    const prevAllConversationIds = useRef<number[]>([]);

    const ids = conversations.map((conversation) => conversation.id).sort();

    if (!equal(ids, prevAllConversationIds.current)) {
        prevAllConversationIds.current = ids.slice();
    }

    useEffect(() => {
        if (!user) return;

        const presenceChannel = window.Echo.join("online");

        presenceChannel
            .here((users: User[]) => {
                users.forEach((onlineUser) => {
                    if (onlineUser.id !== user.id) {
                        updateConversationStatusByUser(onlineUser.id, true);
                    }
                });
            })
            .joining((newUser: User) => {
                if (newUser.id !== user.id) {
                    updateConversationStatusByUser(newUser.id, true);
                }
            })
            .leaving((leavingUser: User) => {
                if (leavingUser.id !== user.id) {
                    updateConversationStatusByUser(leavingUser.id, false);
                }
            });
        return () => {
            window.Echo.leave("online");
        };
    }, [user, prevAllConversationIds.current]);

    useEffect(() => {
        if (!user) return;

        const channelName = `user.${user.id}`;
        const channel = window.Echo.private(channelName);

        channel
            .listen(".conversation.created", (data: { conversation: Conversation }) => {
                addConversations([data.conversation]);
            })
            .listen(".conversation.deleted", (data: { conversation_id: number }) => {
                removeConversation(data.conversation_id);
            });

        return () => {
            window.Echo.leave(channelName);
        };
    }, [user, conversations]);

    useEffect(() => {
        subscribeToAllConversations();

        return () => {
            unsubscribeFromAllConversations();
        };
    }, [allConversationIds]);
    const subscribeToAllConversations = () => {
        if (!user || !allConversationIds.length) return;

        allConversationIds.forEach((conversationId) => {
            const channelName = `conversation.${conversationId}`;
            const channel = window.Echo.private(channelName);

            channel
                .listen(".message.sent", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;
                    handleNewMessage(data.message, conversationId);
                })
                .listen(".message.updated", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;
                    setMessages((prevMessages) =>
                        prevMessages.map((msg) => (msg.id === data.message.id ? data.message : msg)),
                    );
                })
                .listen(".message.deleted", (data: { messageId: number }) => {
                    setMessages((prevMessages) => prevMessages.filter((msg) => msg.id !== data.messageId));
                })
                .listenForWhisper("typing", (data: { user_id: number; isTyping: boolean }) => {
                    updateTypingStatus({
                        conversationId,
                        userId: data.user_id,
                        isTyping: data.isTyping,
                    });
                });
        });
    };

    const unsubscribeFromAllConversations = () => {
        allConversationIds.forEach((conversationId) => {
            window.Echo.leave(`conversation.${conversationId}`);
        });

        setTypingUsers({});
    };

    function handleNewMessage(message: Message, conversationId: number) {
        if (message.conversation_id === currentConversationId) {
            addMessages([message]);
        }
        updateConversationLastMessage(conversationId, message);
    }

    return <SocketContext.Provider value={{}}>{children}</SocketContext.Provider>;
};

export const useSocket = (): SocketContextProps => {
    const context = useContext(SocketContext);
    if (context === undefined) {
        throw new Error("useSocket must be used within a SocketProvider");
    }
    return context;
};
