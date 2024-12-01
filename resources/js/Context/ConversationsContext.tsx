import { Conversation } from "@/types/model";
import React, { createContext, useState, useContext, ReactNode } from "react";

interface ConversationsContextType {
    conversations: Conversation[];
    setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>;
}

interface ConversationsProviderProps {
    children: ReactNode;
}

const ConversationsContext = createContext<
    ConversationsContextType | undefined
>(undefined);

export const ConversationsProvider = ({
    children,
}: ConversationsProviderProps) => {
    const [conversations, setConversations] = useState<Conversation[]>([]);

    return (
        <ConversationsContext.Provider
            value={{ conversations, setConversations }}
        >
            {children}
        </ConversationsContext.Provider>
    );
};

export const useConversations = () => {
    const context = useContext(ConversationsContext);
    if (!context) {
        throw new Error(
            "useConversations must be used within a ConversationsProvider"
        );
    }
    return context;
};
