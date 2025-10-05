// @/Components/Message.tsx (lub odpowiednia ścieżka w Twoim projekcie)

import { cn } from "@/lib/utils";
import MessageStatus from "./MessageStatus";

import DropdownMenu from "@/Components/DropdownMenu";
import { useMessage } from "@/Context/MessageContext";
import { Message as MessageInterface } from "@/types/model";
import { options } from "../constants";
import MessageAvatar from "./MessageAvatar";
import MessageContent from "./MessageContent";
import SenderInfo from "./SenderInfo";

import { useEffect, useRef } from "react";

interface MessageProps {
    message: MessageInterface;
    isLastUnread: boolean;
    onVisible: (messageId: number) => void;
}

export default function Message({ message, isLastUnread, onVisible }: MessageProps) {
    const { startEditing, deleteMessage } = useMessage();
    const { content, sender, timestamp, status, isOwn, files, id } = message;

    const messageRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!isLastUnread || !messageRef.current) {
            return;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                console.log(`[Message.tsx] Message ${id} is visible! Firing onVisible.`);
                if (entry.isIntersecting) {
                    onVisible(id);
                    observer.disconnect();
                }
            },
            {
                root: document.querySelector("[data-conversation-scroll]"),
                threshold: 0.8,
            },
        );

        observer.observe(messageRef.current);

        return () => {
            observer.disconnect();
        };
    }, [isLastUnread, id, onVisible]);

    const dropdownOptions = options({
        onMessageEdit: () => startEditing(id),
        onMessageDelete: () => deleteMessage(id),
    });

    return (
        <div
            ref={messageRef}
            id={`message-${id}`}
            className={cn("flex gap-3", isOwn && "justify-end")}
            data-message-id={id}
        >
            {!isOwn && <MessageAvatar senderInitial={sender.name[0]} senderAvatar={sender.avatar} />}

            <div className={cn("flex max-w-[70%] flex-col gap-1", isOwn && "items-end")}>
                {!isOwn && <SenderInfo sender={sender} timestamp={timestamp} />}
                <MessageContent content={content} files={files} isOwn={isOwn} />
                {isOwn && <MessageStatus timestamp={timestamp} status={status} />}
            </div>

            {isOwn && <DropdownMenu options={dropdownOptions} />}
        </div>
    );
}
