import React from "react";
import { ChatProvider } from "./Context/ChatContext";
import { ToastContainer } from "react-toastify";

export default function Providers({ children }: { children: React.ReactNode }) {
    return (
        <>
            <ChatProvider>
                <ToastContainer />
                {children}
            </ChatProvider>
        </>
    );
}
