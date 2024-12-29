import { useChat } from "@/Context/ChatContext";
import { MessageSquare } from "lucide-react";
import ConversationTypingIndicator from "./ConversationTypingIndicator";
import MessageInput from "./MessageInput";

export default function ConversationInterface() {
    const { currentConversationId } = useChat();

    if (!currentConversationId) {
        return (
            <div className="flex flex-col items-center justify-center flex-1 gap-4 text-muted-foreground">
                <MessageSquare className="w-16 h-16" />
                <p className="text-xl font-medium">Select a conversation to start messaging</p>
            </div>
        );
    }

    return (
        <div className="relative">
            <ConversationTypingIndicator />
            <MessageInput />
        </div>
    );
}
