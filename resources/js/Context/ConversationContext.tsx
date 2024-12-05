// resources/js/Context/ConversationContext.tsx

import React, { createContext, useState, useContext, ReactNode } from "react";
import { Conversation } from "@/types/model";
import { usePage } from "@inertiajs/react";

interface ConversationContextProps {
    conversations: Conversation[];
    setConversations: React.Dispatch<React.SetStateAction<Conversation[]>>;
    updateConversationStatusByUser: (
        participantId: number,
        isOnline: boolean
    ) => void;
    addConversations: (newConversations: Conversation[]) => void;
    currentConversationId: number;
    setCurrentConversationId: React.Dispatch<number>;
}

const ConversationContext = createContext<ConversationContextProps | undefined>(
    undefined
);

export const ConversationProvider = ({ children }: { children: ReactNode }) => {
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [currentConversationId, setCurrentConversationId] =
        useState<number>();
    const { user } = usePage();

    const addConversations = (newConversations: Conversation[]) => {
        setConversations((prevConversations) => {
            const uniqueNewConversations = newConversations.filter(
                (newConversation) =>
                    !prevConversations.some(
                        (prevConversation) =>
                            prevConversation.id === newConversation.id
                    )
            );
            return [...prevConversations, ...uniqueNewConversations];
        });
    };

    const updateConversationStatusByUser = (
        participantId: number,
        isOnline: boolean
    ) => {
        if (user?.id === participantId) return;
        setConversations((prevConversations) =>
            prevConversations.map((conversation) => {
                const isOtherUserInConversation =
                    conversation.participants.some(
                        (participant) => participant.id === participantId
                    );

                return isOtherUserInConversation
                    ? { ...conversation, is_online: isOnline }
                    : conversation;
            })
        );
    };

    return (
        <ConversationContext.Provider
            value={{
                conversations,
                setConversations,
                updateConversationStatusByUser,
                addConversations,
                currentConversationId,
                setCurrentConversationId,
            }}
        >
            {children}
        </ConversationContext.Provider>
    );
};

export const useConversations = (): ConversationContextProps => {
    const context = useContext(ConversationContext);
    if (context === undefined) {
        throw new Error(
            "useConversations must be used within a ConversationProvider"
        );
    }
    return context;
};
