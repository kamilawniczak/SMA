import { Input } from "@/Components/ui/input";
import { useChat } from "@/Context/ChatContext";
import { useMessage } from "@/Context/MessageContext";
import { cn } from "@/lib/utils";
import { AtSign, Hash, Paperclip, Send, Smile, X } from "lucide-react";
import React, { useEffect, useRef } from "react";
import TooltipWithButton from "../../../Components/TooltipWithButton";
import FilePreview from "./FilePreview";

export default function MessageInput() {
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const { handleTyping } = useChat();
    const {
        inputValue,
        setInputValue,
        sendMessage,
        files,
        editingMessageId,
        editMessage,
        cancelEditing,
        canSubmit,
    } = useMessage();

    const isEditing = editingMessageId;
    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isEditing) {
                cancelEditing();
            }
        };
        window.addEventListener("keydown", handleEsc);
        return () => window.removeEventListener("keydown", handleEsc);
    }, [isEditing, cancelEditing]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);

        if (isEditing) return;
        handleTyping(true);

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            handleTyping(false);
        }, 3000);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (isEditing) {
            editMessage();
        } else {
            sendMessage();
            handleTyping(false);
        }
    };

    return (
        <div className="border-t bg-background">
            {isEditing && (
                <div className="flex items-center justify-between px-4 py-2 bg-muted/50">
                    <span className="text-sm text-muted-foreground">
                        Editing message... (press ESC to cancel)
                    </span>
                    <button
                        onClick={cancelEditing}
                        className="text-destructive hover:text-destructive/90"
                    >
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {files.length > 0 && (
                <div className="p-2 border-b">
                    <div className="flex flex-wrap gap-2">
                        {files.map((file, index) => (
                            <FilePreview
                                key={index}
                                file={file}
                                index={index}
                            />
                        ))}
                    </div>
                </div>
            )}

            <div className="p-2">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted">
                    <TooltipWithButton
                        icon={<Paperclip className="size-5" />}
                        tooltipContent="Attach file"
                        buttonProps={{
                            variant: "ghost",
                        }}
                    />

                    <Input
                        className="flex-1 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                        placeholder={
                            isEditing ? "Edit message..." : "Type a message..."
                        }
                        value={inputValue}
                        onChange={handleInputChange}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                    />
                    <TooltipWithButton
                        icon={<AtSign className="size-5" />}
                        tooltipContent="Mention"
                        buttonProps={{
                            variant: "ghost",
                        }}
                    />
                    <TooltipWithButton
                        icon={<Hash className="size-5" />}
                        tooltipContent="Add hashtag"
                        buttonProps={{
                            variant: "ghost",
                        }}
                    />
                    <TooltipWithButton
                        icon={<Smile className="size-5" />}
                        tooltipContent="Add emoji"
                        buttonProps={{
                            variant: "ghost",
                        }}
                    />
                    <TooltipWithButton
                        icon={<Send className="size-5" />}
                        tooltipContent={
                            isEditing ? "Save changes" : "Send message"
                        }
                        buttonProps={{
                            size: "icon",
                            disabled: !canSubmit,
                            onClick: handleSubmit,
                            className: cn(
                                isEditing &&
                                    "bg-orange-500 hover:bg-orange-600",
                            ),
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
