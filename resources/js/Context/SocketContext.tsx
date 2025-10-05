import { markDelivered } from "@/Services/messageStatus";
import { Conversation, ConversationParticipant, Message, MessageStatus, User } from "@/types/model";
import { usePage } from "@inertiajs/react";
import { createContext, ReactNode, useContext, useEffect } from "react";
import { useChat } from "./ChatContext";

interface SocketContextProps {}

const SocketContext = createContext<SocketContextProps | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
    const {
        props: {
            auth: { user },
        },
    } = usePage();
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

        const userChannelName = `user.${user.id}`;
        const userChannel = window.Echo.private(userChannelName);

        userChannel
            .listen(".conversation.created", (data: { conversation: Conversation }) => {
                conversations.add([data.conversation]);
            })
            .listen(".conversation.deleted", (data: { conversation_id: number }) => {
                conversations.remove(data.conversation_id);
            });

        return () => {
            window.Echo.leave(userChannelName);
        };
    }, [user]);

    useEffect(() => {
        if (!user || !conversations.listAllIds.length) return;

        conversations.listAllIds.map((id) =>
            window.Echo.private(`conversation.${id}`)
                .listen(".message.sent", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;
                    if (data.message.conversation_id === currentConversation.id) {
                        messages.add([data.message]);
                        markDelivered(data.message.id);
                    }

                    conversations.updateLastMessage(data.message.conversation_id, data.message);
                })
                .listen(
                    ".conversation.participant.added",
                    (data: { conversation_id: number; participant: ConversationParticipant }) => {
                        conversations.setData((prev) =>
                            prev.map((conv) =>
                                conv.id === data.conversation_id
                                    ? { ...conv, participants: [...conv.participants, data.participant] }
                                    : conv,
                            ),
                        );

                        conversations.setData((prev) =>
                            prev.map((conv) =>
                                conv.id === data.conversation_id && conv.participants.length > 2
                                    ? { ...conv, is_group: true }
                                    : conv,
                            ),
                        );
                    },
                )
                .listen(".message.updated", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;
                    messages.replace(data.message.id, data.message);
                })
                .listen(".message.deleted", (data: { messageId: number; conversationId: number }) => {
                    if (data.conversationId === currentConversation.id) {
                        messages.remove(data.messageId);
                    }
                })
                .listen(".messages.read", (data: { reader_id: number; updated_message_ids: number[] }) => {
                    if (data.reader_id === user.id) return;
                    const updatedIdsSet = new Set(data.updated_message_ids);
                    messages.setData((prev) =>
                        prev.map((m) => (updatedIdsSet.has(m.id) ? { ...m, status: MessageStatus.READ } : m)),
                    );
                })
                .listenForWhisper("typing", (data: { user_id: number; isTyping: boolean }) => {
                    typing.updateStatus({
                        conversationId: id,
                        userId: data.user_id,
                        isTyping: data.isTyping,
                    });
                }),
        );

        return () => {
            conversations.listAllIds.forEach((id) => {
                window.Echo.leave(`conversation.${id}`);
            });
            typing.setUsers({});
        };
    }, [user, conversations.listAllIds, currentConversation.id]);

    return <SocketContext.Provider value={{}}>{children}</SocketContext.Provider>;
};

export const useSocket = (): SocketContextProps => {
    const context = useContext(SocketContext);
    if (context === undefined) {
        throw new Error("useSocket must be used within a SocketProvider");
    }
    return context;
};
