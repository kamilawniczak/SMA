import { cn } from "@/lib/utils";
import MessageStatus from "./MessageStatus";

import DropdownMenu from "@/Components/DropdownMenu";
import { options } from "../constants";
import MessageContent from "./MessageContent";
import MessageAvatar from "./MessageAvatar";
import SenderInfo from "./SenderInfo";
import { Message as MessageInterface } from "@/types/model";
import { useChat } from "@/Context/ChatContext";
import { useMessage } from "@/Context/MessageContext";

export default function Message({ message }: MessageProps) {
    const { currentConversationId } = useChat();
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
                    isOwn && "items-end"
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
