import React, { useEffect, useRef, useState } from "react";
import { Paperclip, AtSign, Hash, Smile, Send } from "lucide-react";
import { Input } from "@/Components/ui/input";
import TooltipWithButton from "../../../Components/TooltipWithButton";
import axios from "axios";
import { toast } from "react-toastify";
import { useChat } from "@/Context/ChatContext";
import { usePage } from "@inertiajs/react";
import { Message, MessageStatus } from "@/types/model";
import { format } from "date-fns";
import { useMessage } from "@/Context/MessageContext";
import FilePreview from "./FilePreview";

interface MessageInputProps {
    inputValue: string;
    setInputValue: React.Dispatch<React.SetStateAction<string>>;
    handleSend: () => void;
}

export default function MessageInput() {
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const { currentConversationId, handleTyping } = useChat();
    const { inputValue, setInputValue, sendMessage, files } = useMessage();

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    const handleTypingEvent = (isTyping: boolean) => {
        if (currentConversationId) {
            handleTyping(currentConversationId, isTyping);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setInputValue(e.target.value);
        handleTypingEvent(true);

        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        typingTimeoutRef.current = setTimeout(() => {
            handleTypingEvent(false);
        }, 3000);
    };

    return (
        <div className="border-t bg-background">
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
                        placeholder="Type a message..."
                        value={inputValue}
                        onChange={handleInputChange}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") {
                                sendMessage();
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
                        tooltipContent="Send message"
                        buttonProps={{
                            size: "icon",
                            disabled: !inputValue,
                            onClick: sendMessage,
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
