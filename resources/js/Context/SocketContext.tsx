import { markDelivered } from "@/Services/messageStatus";
import { chatApi } from "@/store/features/chat/chatApi";
import { useAppDispatch } from "@/store/hooks";
import { Message, MessageStatus, User } from "@/types/model";
import { usePage } from "@inertiajs/react";
import { createContext, ReactNode, useContext, useEffect, useMemo, useRef } from "react";
import { useChat } from "./ChatContext";

interface SocketContextProps {}

const SocketContext = createContext<SocketContextProps | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
    const {
        props: {
            auth: { user },
        },
    } = usePage();
    const dispatch = useAppDispatch();

    const { messages, conversations, currentConversation, typing } = useChat();

    const conversationIds = useMemo(() => {
        return conversations.data.map((c) => c.id);
    }, [conversations.data.length, ...conversations.data.map((c) => c.id)]);

    const currentConversationRef = useRef(currentConversation);
    useEffect(() => {
        currentConversationRef.current = currentConversation;
    }, [currentConversation]);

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
    }, [user, conversationIds]);

    useEffect(() => {
        if (!user) return;

        const userChannelName = `user.${user.id}`;
        const userChannel = window.Echo.private(userChannelName);

        userChannel
            .listen(".conversation.created", (data: { conversation_id: number }) => {
                conversations.add(data.conversation_id);
            })
            .listen(".conversation.deleted", (data: { conversation_id: number }) => {
                conversations.remove(data.conversation_id);
            });

        return () => {
            window.Echo.leave(userChannelName);
        };
    }, [user]);

    useEffect(() => {
        if (!user || !conversations.data.length) return;

        conversations.data.map((conversation) =>
            window.Echo.private(`conversation.${conversation.id}`)
                .listen(
                    ".conversation.updated",
                    (data: { conversation_id: number; name: string; avatar_url: string }) => {
                        conversations.updateCache((conversation) => {
                            if (!conversation || conversation.id !== data.conversation_id) return;
                            conversation.name = data.name;
                            conversation.avatar = data.avatar_url;
                        });
                    },
                )
                .listen(".conversation.participant.added", (data: { conversation_id: number }) => {
                    dispatch(chatApi.util.invalidateTags([{ type: "Participants", id: data.conversation_id }]));
                })
                .listen(".participant.removed", (data: { conversation_id: number }) => {
                    dispatch(
                        chatApi.util.invalidateTags([
                            "Conversations",
                            { type: "Participants", id: data.conversation_id },
                        ]),
                    );
                })
                .listen(".message.sent", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;
                    if (data.message.conversation_id === currentConversationRef.current.id) {
                        messages.add([data.message]);
                        markDelivered(data.message.id);
                    } else {
                        dispatch((dispatch, getState) => {
                            const state = getState();
                            const cacheEntries = state[chatApi.reducerPath].queries;

                            for (const key in cacheEntries) {
                                const entry = cacheEntries[key];
                                if (entry?.endpointName === "getConversations") {
                                    dispatch(
                                        chatApi.util.updateQueryData(
                                            "getConversations",
                                            entry.originalArgs,
                                            (draft) => {
                                                const conversation = draft.pages
                                                    .flatMap((p) => p.data)
                                                    .find((c) => c.id === data.message.conversation_id);
                                                if (conversation) {
                                                    conversation.unread_count = (conversation.unread_count || 0) + 1;
                                                }
                                            },
                                        ),
                                    );
                                }
                            }
                        });
                    }

                    conversations.updateLastMessage(data.message.conversation_id, data.message);
                })
                .listen(".message.updated", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;
                    messages.replace(data.message.id, data.message);
                })
                .listen(".message.deleted", (data: { messageId: number; conversationId: number }) => {
                    if (data.conversationId === currentConversationRef.current.id) {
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
                        conversationId: conversation.id,
                        userId: data.user_id,
                        isTyping: data.isTyping,
                    });
                }),
        );

        return () => {
            conversations.data.forEach((con) => {
                window.Echo.leave(`conversation.${con.id}`);
            });
            typing.setUsers({});
        };
    }, [user, conversationIds]);

    return <SocketContext.Provider value={{}}>{children}</SocketContext.Provider>;
};

export const useSocket = (): SocketContextProps => {
    const context = useContext(SocketContext);
    if (context === undefined) {
        throw new Error("useSocket must be used within a SocketProvider");
    }
    return context;
};
