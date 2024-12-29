import { ChatProvider } from "@/Context/ChatContext";
import { MessageProvider } from "@/Context/MessageContext";

import { SocketProvider } from "@/Context/SocketContext";
import React from "react";

interface ProvidersProps {
    children: React.ReactNode;
}
export default function Providers({ children }: ProvidersProps) {
    return (
        <ChatProvider>
            <MessageProvider>
                <SocketProvider>{children}</SocketProvider>
            </MessageProvider>
        </ChatProvider>
    );
}
