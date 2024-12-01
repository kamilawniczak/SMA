import React from "react";
import { ChatProvider } from "./Context/ChatContext";
import { ToastContainer } from "react-toastify";
import { ConversationsProvider } from "./Context/ConversationsContext";

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <>
            <ConversationsProvider>
                <ChatProvider>
                    <ToastContainer />
                    {children}
                </ChatProvider>
            </ConversationsProvider>
        </>
    );
}
