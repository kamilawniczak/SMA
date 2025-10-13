import { useChat } from "@/Context/ChatContext";
import { MessageSquareCode } from "lucide-react";
import ConversationTypingIndicator from "./ConversationTypingIndicator";
import MessageInput from "./MessageInput";

export default function ConversationInterface() {
    const { currentConversation } = useChat();

    if (!currentConversation.id) {
        return (
            <div className="flex flex-col items-center justify-center flex-1 gap-4 duration-500 text-muted-foreground animate-in fade-in slide-in-from-bottom-8">
                <MessageSquareCode className="duration-1000 size-36 animate-bounce" />
                <p className="text-xl font-medium duration-700 delay-200 animate-in fade-in slide-in-from-bottom-4">
                    Select a conversation to start messaging
                </p>
            </div>
        );
    }

    return (
        <div className="relative flex-shrink-0 w-full">
            <ConversationTypingIndicator />
            <MessageInput />
        </div>
    );
}
