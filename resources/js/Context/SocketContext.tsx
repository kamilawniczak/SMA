import { createContext, useContext, ReactNode, useEffect } from "react";
import { Message, User } from "@/types/model";
import { useChat } from "./ChatContext";
import { usePage } from "@inertiajs/react";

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
        conversations,
        updateConversationLastMessage,
    } = useChat();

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
    }, [user]);

    useEffect(() => {
        subscribeToAllConversations();

        return () => {
            unsubscribeFromAllConversations();
        };
    }, [conversations]);

    const subscribeToAllConversations = () => {
        if (!user || !conversations) return;

        conversations.forEach((conversation) => {
            const channelName = `conversation.${conversation.id}`;
            const channel = window.Echo.private(channelName);

            channel
                .listen(".message.sent", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;
                    handleNewMessage(data.message, conversation.id);
                })
                .listen(".message.updated", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;
                    setMessages((prevMessages) =>
                        prevMessages.map((msg) =>
                            msg.id === data.message.id ? data.message : msg
                        )
                    );
                })
                .listen(".message.deleted", (data: { messageId: number }) => {
                    setMessages((prevMessages) =>
                        prevMessages.filter((msg) => msg.id !== data.messageId)
                    );
                })
                .listenForWhisper(
                    "typing",
                    (data: { user_id: number; isTyping: boolean }) => {
                        updateTypingStatus({
                            conversationId: conversation.id,
                            userId: data.user_id,
                            isTyping: data.isTyping,
                        });
                    }
                );
        });
    };

    const unsubscribeFromAllConversations = () => {
        if (!conversations) return;

        conversations.forEach((conversation) => {
            window.Echo.leave(`conversation.${conversation.id}`);
        });

        setTypingUsers({});
    };

    function handleNewMessage(message: Message, conversationId: number) {
        if (message.conversation_id === currentConversationId) {
            addMessages([message]);
        }
        updateConversationLastMessage(conversationId, message);
    }

    return (
        <SocketContext.Provider value={{}}>{children}</SocketContext.Provider>
    );
};

export const useSocket = (): SocketContextProps => {
    const context = useContext(SocketContext);
    if (context === undefined) {
        throw new Error("useSocket must be used within a SocketProvider");
    }
    return context;
};
