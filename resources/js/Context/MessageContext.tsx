// resources/js/Context/MessageContext.tsx

import React, { createContext, useState, useContext, ReactNode } from "react";
import axios from "axios";
import { Message } from "@/types/model";
import { PaginatedData } from "@/types";

interface FetchMessagesOptions {
    startPage?: number;
    conversationId: number;
}

interface MessageContextProps {
    messages: Message[];
    setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
    addMessages: (newMessages: Message[]) => void;
    addMessagesAtStart: (newMessages: Message[]) => void;
    isLoading: boolean;
    startLoading: () => void;
    stopLoading: () => void;
    fetchOlderMessages: (options: FetchMessagesOptions) => Promise<void>;
    initialFetchMessages: (conversationId: number) => Promise<void>;
    hasMorePages: boolean;
}

const MessageContext = createContext<MessageContextProps | undefined>(
    undefined
);

export const MessageProvider = ({ children }: { children: ReactNode }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMorePages, setHasMorePages] = useState(true);

    const addMessages = (newMessages: Message[]) => {
        setMessages((prevMessages) => {
            const uniqueNewMessages = newMessages.filter(
                (newMsg) =>
                    !prevMessages.some((prevMsg) => prevMsg.id === newMsg.id)
            );
            return [...prevMessages, ...uniqueNewMessages];
        });
    };

    const addMessagesAtStart = (newMessages: Message[]) => {
        setMessages((prevMessages) => {
            const uniqueNewMessages = newMessages.filter(
                (newMsg) =>
                    !prevMessages.some((prevMsg) => prevMsg.id === newMsg.id)
            );
            return [...uniqueNewMessages, ...prevMessages];
        });
    };

    const fetchOlderMessages = async (options: FetchMessagesOptions) => {
        const { startPage = currentPage, conversationId } = options;

        if (isLoading || !hasMorePages) return;

        startLoading();
        try {
            const response = await axios.get(
                route("conversations.messages.index", {
                    conversation: conversationId,
                }),
                {
                    params: { page: startPage },
                }
            );

            const paginatedData: PaginatedData<Message> = response.data;
            const newMessages: Message[] = paginatedData.data;

            if (newMessages && newMessages.length > 0) {
                addMessagesAtStart(newMessages.reverse());
            }

            const lastPage = paginatedData.last_page;
            const currentPageFromResponse = paginatedData.current_page;

            if (currentPageFromResponse >= lastPage) {
                setHasMorePages(false);
            } else {
                setCurrentPage(currentPageFromResponse + 1);
            }
        } catch (error) {
            console.error("Error fetching messages:", error);
        } finally {
            stopLoading();
        }
    };

    const initialFetchMessages = async (conversationId: number) => {
        resetMessages();
        await fetchOlderMessages({ conversationId, startPage: 1 });
    };

    const startLoading = () => {
        setIsLoading(true);
    };

    const stopLoading = () => {
        setIsLoading(false);
    };

    const resetMessages = () => {
        setMessages([]);
        setCurrentPage(1);
        setHasMorePages(true);
    };

    return (
        <MessageContext.Provider
            value={{
                messages,
                setMessages,
                addMessages,
                addMessagesAtStart,
                isLoading,
                startLoading,
                stopLoading,
                fetchOlderMessages,
                initialFetchMessages,
                hasMorePages,
            }}
        >
            {children}
        </MessageContext.Provider>
    );
};

export const useMessages = (): MessageContextProps => {
    const context = useContext(MessageContext);
    if (context === undefined) {
        throw new Error("useMessages must be used within a MessageProvider");
    }
    return context;
};
