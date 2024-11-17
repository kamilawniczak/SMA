import React from "react";
import { Paperclip, AtSign, Hash, Smile, Send } from "lucide-react";
import { Input } from "@/Components/ui/input";
import TooltipWithButton from "../../../Components/TooltipWithButton";

export default function MessageInput({
    inputValue,
    setInputValue,
    handleSend,
    isCollapsed,
}: MessageInputProps) {
    return (
        <div
            className="border-t bg-background"
            style={{ left: isCollapsed ? "80px" : "320px" }}
        >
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

interface MessageInputProps {
    inputValue: string;
    setInputValue: React.Dispatch<React.SetStateAction<string>>;
    handleSend: () => void;
    isCollapsed: boolean;
}
