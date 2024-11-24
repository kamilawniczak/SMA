import { cn } from "@/lib/utils";
import MessageStatus from "./MessageStatus";

import DropdownMenu from "@/Components/DropdownMenu";
import { options } from "../constants";
import MessageContent from "./MessageContent";
import MessageAvatar from "./MessageAvatar";
import SenderInfo from "./SenderInfo";

export default function Message({ message }: MessageProps) {
    const { content, sender, timestamp, status, isOwn, images } = message;

    return (
        <div className={cn("flex gap-3", isOwn && "justify-end")}>
            {!isOwn && <MessageAvatar senderInitial={sender[0]} />}
            <div
                className={cn(
                    "flex max-w-[70%] flex-col gap-1",
                    isOwn && "items-end"
                )}
            >
                {!isOwn && (
                    <SenderInfo sender={sender.name} timestamp={timestamp} />
                )}
                <MessageContent
                    content={content}
                    images={images}
                    isOwn={isOwn}
                />
                {isOwn && (
                    <MessageStatus timestamp={timestamp} status={status} />
                )}
            </div>
            {message.isOwn && <DropdownMenu options={options} />}
        </div>
    );
}

interface MessageProps {
    message: Message;
}
