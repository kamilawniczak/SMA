import { cn } from "@/lib/utils";
import MessageStatus from "./MessageStatus";

import DropdownMenu from "@/Components/DropdownMenu";
import { useMessage } from "@/Context/MessageContext";
import { Message as MessageInterface } from "@/types/model";
import { options } from "../constants";
import MessageAvatar from "./MessageAvatar";
import MessageContent from "./MessageContent";
import SenderInfo from "./SenderInfo";

export default function Message({ message }: MessageProps) {
    const { startEditing, deleteMessage } = useMessage();
    const { content, sender, timestamp, status, isOwn, files, id } = message;

    const dopdownOptions = options({
        onMessageEdit: () => startEditing(id),
        onMessageDelete: () => deleteMessage(id),
    });

    return (
        <div className={cn("flex gap-3", isOwn && "justify-end")}>
            {!isOwn && <MessageAvatar senderInitial={sender.name[0]} />}
            <div
                className={cn(
                    "flex max-w-[70%] flex-col gap-1",
                    isOwn && "items-end",
                )}
            >
                {!isOwn && <SenderInfo sender={sender} timestamp={timestamp} />}
                <MessageContent content={content} files={files} isOwn={isOwn} />
                {isOwn && (
                    <MessageStatus timestamp={timestamp} status={status} />
                )}
            </div>
            {message.isOwn && <DropdownMenu options={dopdownOptions} />}
        </div>
    );
}

interface MessageProps {
    message: MessageInterface;
}
