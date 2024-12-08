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
    progress: number;
    onDrop: (acceptedFiles: File[]) => void;
    removeFile: (index: number) => void;
    clearFiles: () => void;
    sendMessage: () => Promise<void>;
    editMessage: () => Promise<void>;
    deleteMessage: (messageId: number) => Promise<void>;
    editingMessageId: number | null;
    startEditing: (messageId: number) => void;
    cancelEditing: () => void;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

export function MessageProvider({ children }: { children: React.ReactNode }) {
    const [inputValue, setInputValue] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [progress, setProgress] = useState(0);

    const [editingMessageId, setEditingMessageId] = useState<number | null>(
        null
    );

    const {
        addMessages,
        getMessageById,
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

    const startEditing = (messageId: number) => {
        const { content = "" } = getMessageById(messageId) || {};
        setEditingMessageId(messageId);
        setInputValue(content);
        setFiles([]);
    };

    const cancelEditing = () => {
        setEditingMessageId(null);
        setInputValue("");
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
            conversation_id: currentConversationId,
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
                    headers: { "Content-Type": "multipart/form-data" },
                    onUploadProgress: (progressEvent) => {
                        const percentCompleted = Math.round(
                            (progressEvent.loaded * 100) / progressEvent.total!
                        );
                        setProgress(Math.min(50, percentCompleted / 2));
                    },
                    onDownloadProgress: (progressEvent) => {
                        const percentCompleted = Math.round(
                            (progressEvent.loaded * 100) / progressEvent.total!
                        );
                        setProgress(50 + Math.min(50, percentCompleted / 2));
                    },
                }
            );

            replaceMessage(tempId, response.data);
        } catch (error) {
            removeMessage(tempId);
            toast.error("Error sending message");
        } finally {
            setProgress(0);
        }
    };

    const editMessage = async () => {
        if (!editingMessageId) return;
        if (!inputValue.trim() && files.length === 0) return;

        try {
            const response = await axios.put(
                route("conversations.messages.update", {
                    conversation: currentConversationId,
                    message: editingMessageId,
                }),
                { content: inputValue }
            );

            replaceMessage(editingMessageId, response.data);
            cancelEditing();
            toast.success("Message edited successfully");
        } catch (error) {
            toast.error("Failed to edit message");
        }
    };

    const deleteMessage = async (messageId: number) => {
        try {
            await axios.delete(
                route("conversations.messages.destroy", {
                    conversation: currentConversationId,
                    message: messageId,
                })
            );
            removeMessage(messageId);
            toast.success("Message deleted successfully");
        } catch (error) {
            toast.error("Failed to delete message");
        }
    };

    return (
        <MessageContext.Provider
            value={{
                inputValue,
                setInputValue,
                files,
                progress,
                onDrop,
                removeFile,
                clearFiles,
                sendMessage,
                editMessage,
                deleteMessage,
                editingMessageId,
                startEditing,
                cancelEditing,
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
