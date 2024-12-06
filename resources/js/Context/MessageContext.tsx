import React, { createContext, useContext, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { useChat } from "./ChatContext";
import { Message, MessageStatus } from "@/types/model";
import { format } from "date-fns";
import { usePage } from "@inertiajs/react";

interface MessageContextType {
    inputValue: string;
    setInputValue: (value: string) => void;
    sendMessage: () => Promise<void>;
    editMessage: (messageId: number, content: string) => Promise<void>;
    forwardMessage: (
        messageId: number,
        targetConversationId: number
    ) => Promise<void>;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

export function MessageProvider({ children }: { children: React.ReactNode }) {
    const [inputValue, setInputValue] = useState("");
    const {
        addMessages,
        currentConversationId,
        replaceMessage,
        removeMessage,
    } = useChat();
    const { user } = usePage().props.auth;

    const sendMessage = async () => {
        if (!inputValue.trim()) return;

        const tempId = Math.random() * Math.random();
        const tempMessage: Message = {
            id: tempId,
            content: inputValue,
            sender: user,
            timestamp: format(new Date(), "h:mm a"),
            status: MessageStatus.SENT,
            isOwn: true,
            files: [],
        };

        addMessages([tempMessage]);
        setInputValue("");

        try {
            const response = await axios.post(
                route("conversations.messages.store", {
                    conversation: currentConversationId,
                }),
                { content: inputValue }
            );
            replaceMessage(tempId, response.data);
        } catch (error) {
            removeMessage(tempId);
            toast.error("Error sending message");
        }
    };

    const editMessage = async (messageId: number, content: string) => {
        try {
            const response = await axios.put(
                route("conversations.messages.update", {
                    conversation: currentConversationId,
                    message: messageId,
                }),
                { content }
            );
            replaceMessage(messageId, response.data);
            toast.success("Message edited successfully");
        } catch (error) {
            toast.error("Failed to edit message");
        }
    };

    const forwardMessage = async (
        messageId: number,
        targetConversationId: number
    ) => {
        // try {
        //     const response = await axios.post(
        //         route("conversations.messages.forward", {
        //             message: messageId,
        //             targetConversation: targetConversationId,
        //         })
        //     );
        //     toast.success("Message forwarded successfully");
        // } catch (error) {
        //     toast.error("Failed to forward message");
        // }
    };

    return (
        <MessageContext.Provider
            value={{
                inputValue,
                setInputValue,
                sendMessage,
                editMessage,
                forwardMessage,
            }}
        >
            {children}
        </MessageContext.Provider>
    );
}

export const useMessage = () => {
    const context = useContext(MessageContext);
    if (!context) {
        throw new Error("useMessage must be used within a MessageProvider");
    }
    return context;
};
