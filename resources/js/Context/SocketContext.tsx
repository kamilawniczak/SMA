import { markDelivered } from "@/Services/messageStatus";
import { chatApi, useGetAllConversationIdsQuery } from "@/store/features/chat/chatApi";
import { useAppDispatch } from "@/store/hooks";
import { Conversation, Message, MessageStatus, User } from "@/types/model";
import { usePage } from "@inertiajs/react";
import { createContext, ReactNode, useContext, useEffect, useMemo, useRef } from "react";
import { useChat } from "./ChatContext";

interface SocketContextProps {}

const SocketContext = createContext<SocketContextProps | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
    const { props } = usePage();
    const dispatch = useAppDispatch();

    const user = useMemo(() => props.auth.user as User, [props.auth.user?.id]);

    const { data: allConversationIds = [] } = useGetAllConversationIdsQuery(undefined, {
        skip: !user,
    });

    const { messages, conversations, currentConversation, typing, presenceActions } = useChat();

    const conversationIds = useMemo(() => {
        return conversations.data.map((c) => c.id);
    }, [conversations.data]);

    const currentConversationRef = useRef(currentConversation);
    useEffect(() => {
        currentConversationRef.current = currentConversation;
    }, [currentConversation]);

    useEffect(() => {
        if (!user) return;

        const presenceChannel = window.Echo.join("online");

        presenceChannel
            .here((users: User[]) => {
                presenceActions.setInitial(users.filter((u) => u.id !== user.id));
            })
            .joining((joiningUser: User) => {
                if (joiningUser.id !== user.id) {
                    presenceActions.userJoined(joiningUser);
                }
            })
            .leaving((leavingUser: User) => {
                if (leavingUser.id !== user.id) {
                    presenceActions.userLeft(leavingUser);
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
    }, [user, currentConversation]);

    useEffect(() => {
        if (!user || !allConversationIds.length) return;

        allConversationIds.map((conversationId) =>
            window.Echo.private(`conversation.${conversationId}`)
                .listen(
                    ".conversation.updated",
                    (data: { conversation_id: number; name: string; avatar_url: string }) => {
                        dispatch(
                            chatApi.util.invalidateTags([
                                { type: "Participants", id: data.conversation_id },
                                "Conversations",
                            ]),
                        );
                    },
                )
                .listen(".conversation.participant.added", (data: { conversation_id: number }) => {
                    dispatch(
                        chatApi.util.invalidateTags([
                            { type: "Participants", id: data.conversation_id },
                            "Conversations",
                        ]),
                    );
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

                    markDelivered(data.message.conversation_id);

                    if (data.message.conversation_id === currentConversationRef.current.id) {
                        messages.add([data.message]);
                    }

                    dispatch((dispatch, getState) => {
                        const state = getState();
                        const { queries } = state[chatApi.reducerPath];

                        let wasConversationFoundInCache = false;
                        for (const key in queries) {
                            const entry = queries[key];
                            if (entry?.endpointName === "getConversations" && entry.status === "fulfilled") {
                                const isConversationPresent = entry.data.pages
                                    .flatMap((p) => p.data)
                                    .some((c) => c.id === data.message.conversation_id);

                                if (isConversationPresent) {
                                    wasConversationFoundInCache = true;
                                    dispatch(
                                        chatApi.util.updateQueryData(
                                            "getConversations",
                                            entry.originalArgs,
                                            (draft) => {
                                                const content = data.message.content || "[File Attachment]";
                                                let conversationToMove: Conversation | null = null;
                                                let itemIndex = -1;

                                                for (let i = 0; i < draft.pages.length; i++) {
                                                    itemIndex = draft.pages[i].data.findIndex(
                                                        (c) => c.id === data.message.conversation_id,
                                                    );
                                                    if (itemIndex !== -1) {
                                                        conversationToMove = draft.pages[i].data.splice(
                                                            itemIndex,
                                                            1,
                                                        )[0];
                                                        break;
                                                    }
                                                }

                                                if (conversationToMove) {
                                                    const isDuplicateMessage =
                                                        conversationToMove.last_message?.id === data.message.id;

                                                    conversationToMove.last_message = {
                                                        id: data.message.id,
                                                        content: content,
                                                    };
                                                    if (
                                                        data.message.conversation_id !==
                                                            currentConversationRef.current.id &&
                                                        !isDuplicateMessage
                                                    ) {
                                                        conversationToMove.unread_count =
                                                            (conversationToMove.unread_count || 0) + 1;
                                                    }
                                                    draft.pages[0].data.unshift(conversationToMove);
                                                }
                                            },
                                        ),
                                    );
                                }
                            }
                        }

                        if (!wasConversationFoundInCache) {
                            dispatch(chatApi.util.invalidateTags(["Conversations"]));
                        }
                    });
                })
                .listen(".message.updated", (data: { message: Message }) => {
                    if (data.message.sender.id === user.id) return;

                    if (data.message.conversation_id === currentConversationRef.current.id) {
                        messages.replace(data.message.id, data.message);
                    }

                    dispatch((dispatch, getState) => {
                        const state = getState();
                        const { queries } = state[chatApi.reducerPath];

                        for (const key in queries) {
                            const entry = queries[key];
                            if (entry?.endpointName === "getConversations" && entry.status === "fulfilled") {
                                dispatch(
                                    chatApi.util.updateQueryData("getConversations", entry.originalArgs, (draft) => {
                                        const conversation = draft.pages
                                            .flatMap((p) => p.data)
                                            .find((c) => c.id === data.message.conversation_id) as Conversation;
                                        if (conversation && conversation.last_message?.id === data.message.id) {
                                            conversation.last_message = {
                                                id: data.message.id,
                                                content: data.message.content || "[File Attachment]",
                                            };
                                        }
                                    }),
                                );
                            }
                        }
                    });
                })
                .listen(".message.deleted", (data: { messageId: number; conversationId: number }) => {
                    if (data.conversationId === currentConversationRef.current.id) {
                        messages.remove(data.messageId);
                    }
                    let shouldInvalidate = false;

                    dispatch((dispatch, getState) => {
                        const state = getState();
                        const { queries } = state[chatApi.reducerPath];

                        for (const key in queries) {
                            const entry = queries[key];
                            if (entry?.endpointName === "getConversations" && entry.status === "fulfilled") {
                                dispatch(
                                    chatApi.util.updateQueryData("getConversations", entry.originalArgs, (draft) => {
                                        const conversation = draft.pages
                                            .flatMap((p) => p.data)
                                            .find((c) => c.id === data.conversationId) as Conversation;
                                        if (conversation && conversation.last_message?.id === data.messageId) {
                                            conversation.last_message = undefined;
                                            shouldInvalidate = true;
                                        }
                                    }),
                                );
                            }
                        }
                    });

                    if (shouldInvalidate) {
                        dispatch(chatApi.util.invalidateTags(["Conversations"]));
                    }
                })
                .listen(".messages.delivered", (data: { deliverer_id: number; updated_message_ids: number[] }) => {
                    if (data.deliverer_id === user.id) return;
                    const updatedIdsSet = new Set(data.updated_message_ids);
                    messages.setData((prev) =>
                        prev.map((m) => (updatedIdsSet.has(m.id) ? { ...m, status: MessageStatus.DELIVERED } : m)),
                    );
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
                        conversationId,
                        userId: data.user_id,
                        isTyping: data.isTyping,
                    });
                }),
        );

        return () => {
            allConversationIds.forEach((conversationId) => {
                window.Echo.leave(`conversation.${conversationId}`);
            });
            typing.setUsers({});
        };
    }, [user, allConversationIds, conversationIds, currentConversation.id]);

    return <SocketContext.Provider value={{}}>{children}</SocketContext.Provider>;
};

export const useSocket = (): SocketContextProps => {
    const context = useContext(SocketContext);
    if (context === undefined) {
        throw new Error("useSocket must be used within a SocketProvider");
    }
    return context;
};
