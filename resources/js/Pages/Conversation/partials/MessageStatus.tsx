import { useChat } from "@/Context/ChatContext";
import { MessageStatus as MessageStatusEnums } from "@/types/model";
import { Check } from "lucide-react";

export default function MessageStatus({ timestamp, status }: MessageStatusProps) {
    const { currentConversation } = useChat();

    if (currentConversation.data?.is_group) {
        return;
    }
    return (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <span>{timestamp}</span>
            {status === MessageStatusEnums.DELIVERED && <Check className="w-3 h-3" />}
            {status === MessageStatusEnums.READ && (
                <div className="flex">
                    <Check className="w-3 h-3" />
                    <Check className="w-3 h-3 -ml-1" />
                </div>
            )}
        </div>
    );
}

interface MessageStatusProps {
    timestamp: string;
    status: MessageStatusEnums;
}
