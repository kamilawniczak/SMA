import { ConversationProvider } from "@/Context/ConversationContext";
import { MessageProvider } from "@/Context/MessageContext";
import { SocketProvider } from "@/Context/SocketContext";
import React from "react";

interface ProvidersProps {
    children: React.ReactNode;
}
export default function Providers({ children }: ProvidersProps) {
    return (
        <>
            <ConversationProvider>
                <MessageProvider>
                    <SocketProvider>{children}</SocketProvider>
                </MessageProvider>
            </ConversationProvider>
        </>
    );
}
