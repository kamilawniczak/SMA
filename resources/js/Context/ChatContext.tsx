import React, { createContext, useState, useContext, useEffect } from "react";

type Message = {
    id: number;
    content: string;
    sender: string;
    timestamp: string;
    status: "sent" | "delivered" | "read";
    isOwn: boolean;
    images?: string[];
};

interface ChatContextProps {
    messages: Message[];
    setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
    isLoading: boolean;
    setIsLoading: React.Dispatch<React.SetStateAction<boolean>>;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const ChatProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);

    // const { conversationId } = useConversation();
    const conversationId = 1;
    // useEffect(() => {
    //     if (!conversationId) return;

    //     const channelName = `conversation.${conversationId}`;
    //     const channel = window.Echo.private(channelName);

    //     channel.listen(
    //         "MessageStatusUpdated",
    //         (event: { message: Message }) => {
    //             const updatedMessage = event.message;

    //             setMessages((prevMessages) =>
    //                 prevMessages.map((msg) =>
    //                     msg.id === updatedMessage.id ? updatedMessage : msg
    //                 )
    //             );
    //         }
    //     );

    //     return () => {
    //         window.Echo.leaveChannel(channelName);
    //     };
    // }, [conversationId]);

    return (
        <ChatContext.Provider
            value={{ messages, setMessages, isLoading, setIsLoading }}
        >
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = (): ChatContextProps => {
    const context = useContext(ChatContext);
    if (context === undefined) {
        throw new Error("useChat must be used within a ChatProvider");
    }
    return context;
};
