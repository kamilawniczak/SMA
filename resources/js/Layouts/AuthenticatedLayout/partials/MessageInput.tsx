import React, { useState } from "react";
import { Paperclip, AtSign, Hash, Smile, Send } from "lucide-react";
import { Input } from "@/Components/ui/input";
import TooltipWithButton from "../../../Components/TooltipWithButton";
import { useMessages } from "@/Context/MessageContext";
import axios from "axios";
import { useConversations } from "@/Context/ConversationContext";
import { toast } from "react-toastify";

interface MessageInputProps {
    inputValue: string;
    setInputValue: React.Dispatch<React.SetStateAction<string>>;
    handleSend: () => void;
}

export default function MessageInput() {
    const [inputValue, setInputValue] = useState("");

    const { addMessages } = useMessages();
    const { currentConversationId } = useConversations();

    const handleSend = async () => {
        if (!inputValue.trim()) return;

        try {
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
                        onChange={(e) => setInputValue(e.target.value)}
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
