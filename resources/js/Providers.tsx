import React from "react";
import { ChatProvider } from "./Context/ChatContext";

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <>
            <ChatProvider>{children}</ChatProvider>
        </>
    );
}
