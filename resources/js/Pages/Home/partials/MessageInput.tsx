import React from "react";
import { Paperclip, AtSign, Hash, Smile, Send } from "lucide-react";
import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/Components/ui/tooltip";

export default function MessageInput({
    inputValue,
    setInputValue,
    handleSend,
    isCollapsed,
}: MessageInputProps) {
    return (
        <div
            className="border-t  bg-background"
            style={{ left: isCollapsed ? "80px" : "320px" }}
        >
            <div className="p-4">
                <div className="flex items-center gap-2 p-2 rounded-lg bg-muted">
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="rounded-full h-9 w-9"
                                >
                                    <Paperclip className="w-5 h-5" />
                                    <span className="sr-only">Attach file</span>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Attach file</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                    <Input
                        className="flex-1 bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                        placeholder="Type a message..."
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                    />
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="rounded-full h-9 w-9"
                                >
                                    <AtSign className="w-5 h-5" />
                                    <span className="sr-only">Mention</span>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Mention</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="rounded-full h-9 w-9"
                                >
                                    <Hash className="w-5 h-5" />
                                    <span className="sr-only">Add hashtag</span>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Add hashtag</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="rounded-full h-9 w-9"
                                >
                                    <Smile className="w-5 h-5" />
                                    <span className="sr-only">Add emoji</span>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Add emoji</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
                    <TooltipProvider>
                        <Tooltip>
                            <TooltipTrigger asChild>
                                <Button
                                    size="icon"
                                    className="rounded-full h-9 w-9"
                                    disabled={!inputValue}
                                    onClick={handleSend}
                                >
                                    <Send className="w-5 h-5" />
                                    <span className="sr-only">
                                        Send message
                                    </span>
                                </Button>
                            </TooltipTrigger>
                            <TooltipContent>Send message</TooltipContent>
                        </Tooltip>
                    </TooltipProvider>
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
