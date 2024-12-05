import { ChatProvider } from "@/Context/ChatContext";

import { SocketProvider } from "@/Context/SocketContext";
import React from "react";

interface ProvidersProps {
    children: React.ReactNode;
}
export default function Providers({ children }: ProvidersProps) {
    return (
        <ChatProvider>
            <SocketProvider>{children}</SocketProvider>
        </ChatProvider>
    );
}
