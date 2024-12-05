import React, { createContext, useContext, useEffect, ReactNode } from "react";
import { Message, User } from "@/types/model";

import { useMessages } from "./MessageContext";
import { useConversations } from "./ConversationContext";
import { usePage } from "@inertiajs/react";

interface SocketContextProps {
    typingUsers: { [conversationId: number]: User[] };
    subscribeToConversation: (conversationId: number) => void;
    unsubscribeFromConversation: (conversationId: number) => void;
    handleTyping: (conversationId: number, isTyping: boolean) => void;
}

const SocketContext = createContext<SocketContextProps | undefined>(undefined);

export const SocketProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const [typingUsers, setTypingUsers] = React.useState<{
        [conversationId: number]: User[];
    }>({});
    const { addMessages, setMessages } = useMessages();
    const { updateConversationStatusByUser } = useConversations();
    const { user } = usePage();

    useEffect(() => {
        if (!user) return;

        const presenceChannel = window.Echo.join("online");

        presenceChannel
            .here((users: User[]) => {
                users.forEach((onlineUser) => {
                    updateConversationStatusByUser(onlineUser.id, true);
                });
            })
            .joining((newUser: User) => {
                updateConversationStatusByUser(newUser.id, true);
            })
            .leaving((leavingUser: User) => {
                updateConversationStatusByUser(leavingUser.id, false);
            });

        return () => {
            window.Echo.leave("online");
        };
    }, [user]);

    const subscribeToConversation = (conversationId: number) => {
        if (!user) return;

        const channelName = `conversation.${conversationId}`;
        const channel = window.Echo.private(channelName);

        channel
            .listen(".message.sent", (data: { message: Message }) => {
                addMessages([data.message]);
            })
            .listen(".message.updated", (data: { message: Message }) => {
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
                    setTypingUsers((prev) => {
                        const typingUsersInConversation =
                            prev[conversationId] || [];
                        const userExists = typingUsersInConversation.some(
                            (u) => u.id === data.user_id
                        );

                        if (data.isTyping) {
                            if (!userExists) {
                                const typingUser = {
                                    id: data.user_id,
                                    name: `User ${data.user_id}`,
                                };

                                return {
                                    ...prev,
                                    [conversationId]: [
                                        ...typingUsersInConversation,
                                        typingUser,
                                    ],
                                };
                            }
                        } else {
                            if (userExists) {
                                return {
                                    ...prev,
                                    [conversationId]:
                                        typingUsersInConversation.filter(
                                            (u) => u.id !== data.user_id
                                        ),
                                };
                            }
                        }
                        return prev;
                    });
                }
            );
    };

    const unsubscribeFromConversation = (conversationId: number) => {
        window.Echo.leave(`conversation.${conversationId}`);
        setTypingUsers((prev) => {
            const updatedTypingUsers = { ...prev };
            delete updatedTypingUsers[conversationId];
            return updatedTypingUsers;
        });
    };

    const handleTyping = (conversationId: number, isTyping: boolean) => {
        if (!user) return;

        window.Echo.private(`conversation.${conversationId}`).whisper(
            "typing",
            {
                user_id: user.id,
                isTyping,
            }
        );
    };

    return (
        <SocketContext.Provider
            value={{
                typingUsers,
                subscribeToConversation,
                unsubscribeFromConversation,
                handleTyping,
            }}
        >
            {children}
        </SocketContext.Provider>
    );
};

export const useSocket = (): SocketContextProps => {
    const context = useContext(SocketContext);
    if (context === undefined) {
        throw new Error("useSocket must be used within a SocketProvider");
    }
    return context;
};
