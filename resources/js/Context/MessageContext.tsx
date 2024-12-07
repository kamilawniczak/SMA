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
    files: File[];
    onDrop: (acceptedFiles: File[]) => void;
    removeFile: (index: number) => void;
    clearFiles: () => void;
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
    const [files, setFiles] = useState<File[]>([]);
    const {
        addMessages,
        currentConversationId,
        replaceMessage,
        removeMessage,
    } = useChat();
    const { user } = usePage().props.auth;

    const onDrop = (acceptedFiles: File[]) => {
        if (files.length + acceptedFiles.length > 5) {
            toast.error("You can only upload up to 5 files at a time.");
            return;
        }
        setFiles((prev) => [...prev, ...acceptedFiles]);
    };

    const removeFile = (index: number) => {
        setFiles((files) => files.filter((_, i) => i !== index));
    };

    const clearFiles = () => {
        setFiles([]);
    };

    const sendMessage = async () => {
        if (!inputValue.trim() && files.length === 0) return;

        const tempId = Math.random() * Math.random();
        const formData = new FormData();

        if (inputValue.trim()) {
            formData.append("content", inputValue);
        }

        files.forEach((file) => {
            formData.append("files[]", file);
        });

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
        clearFiles();

        try {
            const response = await axios.post(
                route("conversations.messages.store", {
                    conversation: currentConversationId,
                }),
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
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
                files,
                onDrop,
                removeFile,
                clearFiles,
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
