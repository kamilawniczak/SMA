import React, { useEffect, useRef, useState } from "react";
import { Paperclip, AtSign, Hash, Smile, Send } from "lucide-react";
import { Input } from "@/Components/ui/input";
import TooltipWithButton from "../../../Components/TooltipWithButton";
import axios from "axios";
import { toast } from "react-toastify";
import { useChat } from "@/Context/ChatContext";

interface MessageInputProps {
    inputValue: string;
    setInputValue: React.Dispatch<React.SetStateAction<string>>;
    handleSend: () => void;
}

export default function MessageInput() {
    const [inputValue, setInputValue] = useState("");
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const { addMessages, currentConversationId, messages, handleTyping } =
        useChat();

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

    const handleSend = async () => {
        if (!inputValue.trim()) return;

        try {
            const currentMessages = [...messages];
            const response = await axios.post(
                route("conversations.messages.store", {
                    conversation: currentConversationId,
                }),
                {
                    content: inputValue,
                }
            );

            const newMessage = response.data;
            addMessages([newMessage]);
            setInputValue("");
            handleTypingEvent(false);
        } catch (error) {
            toast.error("Error sending message");
        }
    };

    return (
        <div className="border-t bg-background">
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
                                handleSend();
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
                            onClick: handleSend,
                        }}
                    />
                </div>
            </div>
        </div>
    );
}
