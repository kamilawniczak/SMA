import { markDelivered } from "@/Services/messageStatus";
import { Conversation, Message, User } from "@/types/model";
import { usePage } from "@inertiajs/react";
import { createContext, ReactNode, useContext, useEffect } from "react";
import { useChat } from "./ChatContext";

interface SocketContextProps {}

const SocketContext = createContext<SocketContextProps | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
    const { user } = usePage().props.auth;
    const { messages, conversations, currentConversation, typing } = useChat();

    useEffect(() => {
        if (!user) return;

        const presenceChannel = window.Echo.join("online");

        presenceChannel
            .here((users: User[]) => {
                users.forEach((onlineUser) => {
                    if (onlineUser.id !== user.id) {
                        conversations.updateStatusByUser(onlineUser.id, true);
                    }
                });
            })
            .joining((newUser: User) => {
                if (newUser.id !== user.id) {
                    conversations.updateStatusByUser(newUser.id, true);
                }
            })
            .leaving((leavingUser: User) => {
                if (leavingUser.id !== user.id) {
                    conversations.updateStatusByUser(leavingUser.id, false);
                }
            });
        return () => {
            window.Echo.leave("online");
        };
    }, [user, conversations.data.length]);

    useEffect(() => {
        if (!user) return;

        const channelName = `user.${user.id}`;
        const channel = window.Echo.private(channelName);

        channel
            .listen(".conversation.created", (data: { conversation: Conversation }) => {
                conversations.add([data.conversation]);
            })
            .listen(".conversation.deleted", (data: { conversation_id: number }) => {
                conversations.remove(data.conversation_id);
            });

        return () => {
            window.Echo.leave(channelName);
        };
    }, [user, conversations]);

    useEffect(() => {
        if (!user || !conversations.listAllIds.length) return;

        conversations.listAllIds.forEach((conversationId) => {
            const channelName = `conversation.${conversationId}`;
            const channel = window.Echo.private(channelName);

            channel
                .listen(".message.sent", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;

                    handleNewMessage(data.message, conversationId);
                })
                .listen(".message.updated", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;
                    messages.setData((prevMessages) =>
                        prevMessages.map((msg) => (msg.id === data.message.id ? data.message : msg)),
                    );
                })
                .listen(".message.deleted", (data: { messageId: number }) => {
                    messages.setData((prevMessages) => prevMessages.filter((msg) => msg.id !== data.messageId));
                })
                .listen(".message.status_updated", (data: { id: number; status: Message["status"] }) => {
                    messages.setData((prev) => prev.map((m) => (m.id === data.id ? { ...m, status: data.status } : m)));
                })
                .listenForWhisper("typing", (data: { user_id: number; isTyping: boolean }) => {
                    typing.updateStatus({
                        conversationId,
                        userId: data.user_id,
                        isTyping: data.isTyping,
                    });
                });

            return () => {
                conversations.listAllIds.forEach((conversationId) => {
                    window.Echo.leave(`conversation.${conversationId}`);
                });

                typing.setUsers({});
            };
        });
    }, [user, conversations.data.length]);

    function handleNewMessage(message: Message, conversationId: number) {
        if (message.conversation_id === currentConversation.id) {
            messages.add([message]);
            markDelivered(message.id);
        }
        conversations.updateLastMessage(conversationId, message);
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
