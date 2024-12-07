import { createContext, useContext, ReactNode, useEffect } from "react";
import { Message, User } from "@/types/model";
import { useChat } from "./ChatContext";
import { usePage } from "@inertiajs/react";

interface SocketContextProps {
    subscribeToConversation: (conversationId: number) => void;
    unsubscribeFromConversation: (conversationId: number) => void;
}

const SocketContext = createContext<SocketContextProps | undefined>(undefined);

export const SocketProvider = ({ children }: { children: ReactNode }) => {
    const { user } = usePage().props.auth;
    const {
        addMessages,
        setMessages,
        updateConversationStatusByUser,
        setTypingUsers,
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

    const subscribeToConversation = (conversationId: number) => {
        if (!user) return;

        const channelName = `conversation.${conversationId}`;
        const channel = window.Echo.private(channelName);

        channel
            .listen(".message.sent", (data: { message: Message }) => {
                if (data.message.sender.id === user.id) return;
                addMessages([data.message]);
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

    return (
        <SocketContext.Provider
            value={{
                subscribeToConversation,
                unsubscribeFromConversation,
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
