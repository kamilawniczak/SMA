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
    isLoadingFiles: boolean;
    cancelEditing: () => void;
    canSubmit: boolean;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

export function MessageProvider({ children }: { children: React.ReactNode }) {
    const [inputValue, setInputValue] = useState("");
    const [files, setFiles] = useState<File[]>([]);
    const [progress, setProgress] = useState(0);

    const [editingMessageId, setEditingMessageId] = useState<number | null>(
        null
    );
    const [isLoadingFiles, setIsLoadingFiles] = useState(false);

    const {
        addMessages,
        getMessageById,
        currentConversationId,
        replaceMessage,
        removeMessage,
        updateConversationLastMessage,
    } = useChat();
    const { user } = usePage().props.auth;

    const canSubmit = inputValue?.trim()?.length > 0 || files.length > 0;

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
        const message = getMessageById(messageId);
        if (!message) return;

        setEditingMessageId(messageId);
        setInputValue(message.content || "");

        if (message.files?.length) {
            setIsLoadingFiles(true);
            Promise.all(
                message.files.map(async (fileResource) => {
                    const response = await fetch(fileResource.url);
                    const blob = await response.blob();
                    return new File([blob], fileResource.name, {
                        type: fileResource.mime,
                    });
                })
            )
                .then((files) => {
                    const validFiles = files.filter(
                        (file): file is File => !!file
                    );
                    setFiles(validFiles);
                })
                .catch((error) => {
                    toast.error("Failed to load attached files");
                })
                .finally(() => {
                    setIsLoadingFiles(false);
                });
        }
    };

    const cancelEditing = () => {
        setEditingMessageId(null);
        setInputValue("");
        setFiles([]);
    };
    const sendMessage = async () => {
        if (!canSubmit) return;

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
                route("api.conversations.messages.store", {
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
            updateConversationLastMessage(currentConversationId, response.data);
        } catch (error) {
            console.error(error);
            removeMessage(tempId);
            toast.error("Error sending message");
        } finally {
            setProgress(0);
        }
    };

    const editMessage = async () => {
        if (!editingMessageId || !canSubmit) return;

        const formData = new FormData();
        formData.append("_method", "PUT");
        formData.append("content", inputValue);
        files.forEach((file) => {
            formData.append("files[]", file);
        });

        try {
            setProgress(0);
            const response = await axios.post(
                route("api.conversations.messages.update", {
                    conversation: currentConversationId,
                    message: editingMessageId,
                }),
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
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
            replaceMessage(+editingMessageId, response.data);
            cancelEditing();
            toast.success("Message edited successfully");
        } catch (error) {
            toast.error("Failed to edit message");
        } finally {
            setProgress(0);
        }
    };

    const deleteMessage = async (messageId: number) => {
        try {
            if (messageId === editingMessageId) {
                cancelEditing();
            }

            await axios.delete(
                route("api.conversations.messages.destroy", {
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
                isLoadingFiles,
                deleteMessage,
                editingMessageId,
                startEditing,
                cancelEditing,
                canSubmit,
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
