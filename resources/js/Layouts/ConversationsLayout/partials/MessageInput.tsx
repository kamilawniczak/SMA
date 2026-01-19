import { useChat } from "@/Context/ChatContext";
import { useMessage } from "@/Context/MessageContext";
import { cn } from "@/lib/utils";
import { AtSign, Hash, Paperclip, Send, Smile, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import TooltipWithButton from "../../../Components/TooltipWithButton";
import FilePreview from "./FilePreview";

import data from "@emoji-mart/data";
import Picker from "@emoji-mart/react";

export default function MessageInput() {
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const { typing } = useChat();
    const {
        inputValue,
        setInputValue,
        sendMessage,
        files,
        editingMessageId,
        editMessage,
        cancelEditing,
        canSubmit,
        onDrop,
    } = useMessage();

    const [showEmojiPicker, setShowEmojiPicker] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const emojiPickerRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const isEditing = !!editingMessageId;

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const emojiButton = document.getElementById("emoji-button");
            if (
                emojiPickerRef.current &&
                !emojiPickerRef.current.contains(event.target as Node) &&
                emojiButton &&
                !emojiButton.contains(event.target as Node)
            ) {
                setShowEmojiPicker(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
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

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }
        };
    }, []);

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInputValue(e.target.value);
        if (isEditing) return;

        typing.handle(true);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => typing.handle(false), 3000);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!canSubmit) return;

        if (isEditing) {
            editMessage();
        } else {
            sendMessage();
        }

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typing.handle(false);
        setShowEmojiPicker(false);

        if (textareaRef.current) {
            textareaRef.current.style.height = "auto";
        }
    };

    const onEmojiSelect = (emoji: { native: string }) => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const text = inputValue;
        const newText = text.substring(0, start) + emoji.native + text.substring(end);

        setInputValue(newText);

        const newCursorPosition = start + emoji.native.length;
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(newCursorPosition, newCursorPosition);
        }, 0);
    };

    return (
        <div className="border-t bg-background">
            {isEditing && (
                <div className="flex items-center justify-between px-4 py-2 text-sm bg-muted/50 text-muted-foreground">
                    <span>
                        Editing message... (press <kbd className="px-1.5 py-0.5 border rounded bg-background">ESC</kbd>{" "}
                        to cancel)
                    </span>
                    <button onClick={cancelEditing} className="text-destructive hover:text-destructive/90">
                        <X className="w-4 h-4" />
                    </button>
                </div>
            )}

            {files.length > 0 && (
                <div className="p-2 border-b">
                    <div className="flex flex-wrap gap-2">
                        {files.map((file, index) => (
                            <FilePreview key={index} file={file} index={index} />
                        ))}
                    </div>
                </div>
            )}

            <div className="relative p-2">
                {showEmojiPicker && (
                    <div ref={emojiPickerRef} className="absolute z-10 mb-2 right-2 bottom-full">
                        <Picker data={data} onEmojiSelect={onEmojiSelect} theme="dark" />
                    </div>
                )}

                <form onSubmit={handleSubmit} className="flex items-start gap-2 p-2 rounded-lg bg-muted">
                    <input
                        type="file"
                        ref={fileInputRef}
                        multiple
                        accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => {
                            const fileList = e.target.files;
                            if (fileList && fileList.length > 0) {
                                onDrop(Array.from(fileList));
                            }
                        }}
                    />
                    <TooltipWithButton
                        icon={<Paperclip className="size-5" />}
                        tooltipContent="Attach file"
                        buttonProps={{
                            type: "button",
                            variant: "ghost",
                            onClick: () => fileInputRef.current?.click(),
                        }}
                    />

                    <textarea
                        ref={textareaRef}
                        className="flex-1 w-full bg-transparent border-0 resize-none focus-visible:ring-0 focus-visible:ring-offset-0 scrollbar-primary py-1.5"
                        placeholder={isEditing ? "Edit message..." : "Type a message..."}
                        value={inputValue}
                        onChange={handleInputChange}
                        onKeyDown={(e) => {
                            if (e.key === "Enter" && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit(e);
                            }
                        }}
                        rows={1}
                        style={{ height: "auto", overflowY: "hidden" }}
                        onInput={(e) => {
                            const target = e.currentTarget;
                            target.style.height = "auto";
                            target.style.height = `${target.scrollHeight}px`;
                        }}
                    />

                    <div className="flex self-end">
                        <TooltipWithButton
                            icon={<AtSign className="size-5" />}
                            tooltipContent="Mention"
                            buttonProps={{ type: "button", variant: "ghost" }}
                        />
                        <TooltipWithButton
                            icon={<Hash className="size-5" />}
                            tooltipContent="Add hashtag"
                            buttonProps={{ type: "button", variant: "ghost" }}
                        />

                        <TooltipWithButton
                            icon={<Smile className="size-5" />}
                            tooltipContent="Add emoji"
                            buttonProps={{
                                type: "button",
                                variant: "ghost",
                                onClick: () => setShowEmojiPicker((prev) => !prev),
                                id: "emoji-button",
                            }}
                        />
                        <TooltipWithButton
                            icon={<Send className="size-5" />}
                            tooltipContent={isEditing ? "Save changes" : "Send message"}
                            buttonProps={{
                                type: "submit",
                                size: "icon",
                                disabled: !canSubmit,
                                className: cn("self-end", isEditing && "bg-orange-500 hover:bg-orange-600"),
                            }}
                        />
                    </div>
                </form>
            </div>
        </div>
    );
}
