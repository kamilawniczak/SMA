import React, { createContext, useState, useContext, ReactNode } from "react";
import axios from "axios";
import { Message } from "@/types/model";
import { PaginatedData } from "@/types";

interface ChatContextProps {
    messages: Message[];
    setMessages: React.Dispatch<React.SetStateAction<Message[]>>;
    addMessages: (newMessages: Message[]) => void;
    addMessagesAtStart: (newMessages: Message[]) => void;
    isLoading: boolean;
    startLoading: () => void;
    stopLoading: () => void;
    fetchOlderMessages: (conversationId: number) => Promise<void>;
    hasMorePages: boolean;
}

const ChatContext = createContext<ChatContextProps | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({
    children,
}) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [hasMorePages, setHasMorePages] = useState<boolean>(true);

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

    const fetchOlderMessages = async (conversationId: number) => {
        if (isLoading || !hasMorePages) return;

        startLoading();
        try {
            const response = await axios.get(
                route("conversations.messages.index", {
                    conversation: conversationId,
                }),
                {
                    params: { page: currentPage },
                }
            );

            const paginatedData: PaginatedData<Message> = response.data;

            const newMessages: Message[] = paginatedData.data;

            console.log(newMessages);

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

    const startLoading = () => {
        setIsLoading(true);
    };
    const stopLoading = () => {
        setIsLoading(false);
    };

    return (
        <ChatContext.Provider
            value={{
                messages,
                setMessages,
                addMessages,
                addMessagesAtStart,
                isLoading,
                startLoading,
                stopLoading,
                fetchOlderMessages,
                hasMorePages,
            }}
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
