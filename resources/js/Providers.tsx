import React from "react";
import { ToastContainer } from "react-toastify";
import { SocketProvider } from "./Context/SocketContext";
import { User } from "./types/model";
import { AuthProvider } from "./Context/AuthContext";
import { ConversationProvider } from "./Context/ConversationContext";
import { MessageProvider } from "./Context/MessageContext";

type Options = {
    user: User;
};

interface ProvidersProps {
    children: React.ReactNode;
    options: Options;
}
export default function Providers({ children, options }: ProvidersProps) {
    return (
        <>
            <AuthProvider initialUser={options.user}>
                <ToastContainer />
                {children}
            </AuthProvider>
        </>
    );
}
