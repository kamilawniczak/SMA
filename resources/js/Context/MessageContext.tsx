import { Message, MessageStatus } from "@/types/model";
import { usePage } from "@inertiajs/react";
import axios from "axios";
import { format } from "date-fns";
import React, { createContext, useContext, useState } from "react";
import { toast } from "react-toastify";
import { useChat } from "./ChatContext";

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

    const [editingMessageId, setEditingMessageId] = useState<number | null>(null);
    const [isLoadingFiles, setIsLoadingFiles] = useState(false);

    const { currentConversation, messages, conversations } = useChat();
    const { user } = usePage().props.auth;

    const canSubmit = inputValue?.trim()?.length > 0 || files.length > 0;

    const onDrop = (acceptedFiles: File[]) => {
        const MAX_FILES = 5;
        const MAX_SIZE = 5 * 1024 * 1024; // 5MB
        const ALLOWED_TYPES = [
            "image/jpeg",
            "image/png",
            "image/gif",
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ];

        if (files.length + acceptedFiles.length > MAX_FILES) {
            toast.error(`You can only upload up to ${MAX_FILES} files at a time.`);
            return;
        }
        const validFiles: File[] = [];

        acceptedFiles.forEach((file) => {
            if (file.size > MAX_SIZE) {
                toast.error(`File "${file.name}" exceeds 5MB limit.`);
                return;
            }
            if (!ALLOWED_TYPES.includes(file.type)) {
                toast.error(`File "${file.name}" has invalid type. Allowed: jpeg, png, gif, pdf, doc, docx.`);
                return;
            }
            validFiles.push(file);
        });

        if (validFiles.length > 0) {
            setFiles((prev) => [...prev, ...validFiles]);
        }
    };

    const removeFile = (index: number) => {
        setFiles((files) => files.filter((_, i) => i !== index));
    };

    const clearFiles = () => {
        setFiles([]);
    };

    const startEditing = (messageId: number) => {
        const message = messages.getById(messageId);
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
                }),
            )
                .then((files) => {
                    const validFiles = files.filter((file): file is File => !!file);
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

        const tempId = Date.now() * 1000 + Math.floor(Math.random() * 1000);
        const formData = new FormData();

        if (inputValue.trim()) {
            formData.append("content", inputValue);
        }

        files.forEach((file) => {
            formData.append("files[]", file);
        });

        const tempMessage: Message = {
            id: tempId,
            conversation_id: currentConversation.id,
            content: inputValue,
            sender: user,
            timestamp: format(new Date(), "h:mm a"),
            status: MessageStatus.SENT,
            isOwn: true,
            files: [],
        };

        messages.add([tempMessage]);
        setInputValue("");
        clearFiles();

        try {
            const response = await axios.post(
                route("api.v1.write.conversations.messages.store", {
                    conversation: currentConversation.id,
                }),
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                    onUploadProgress: (progressEvent) => {
                        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total!);
                        setProgress(Math.min(50, percentCompleted / 2));
                    },
                    onDownloadProgress: (progressEvent) => {
                        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total!);
                        setProgress(50 + Math.min(50, percentCompleted / 2));
                    },
                },
            );

            messages.replace(tempId, response.data.data);
            conversations.updateLastMessage(currentConversation.id, response.data.data);
        } catch (error) {
            console.error(error);
            messages.remove(tempId);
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
                route("api.v1.write.conversations.messages.update", {
                    conversation: currentConversation.id,
                    message: editingMessageId,
                }),
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                    onUploadProgress: (progressEvent) => {
                        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total!);
                        setProgress(Math.min(50, percentCompleted / 2));
                    },
                    onDownloadProgress: (progressEvent) => {
                        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total!);
                        setProgress(50 + Math.min(50, percentCompleted / 2));
                    },
                },
            );
            messages.replace(+editingMessageId, response.data.data);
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
                route("api.v1.write.conversations.messages.destroy", {
                    conversation: currentConversation.id,
                    message: messageId,
                }),
            );
            messages.remove(messageId);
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
