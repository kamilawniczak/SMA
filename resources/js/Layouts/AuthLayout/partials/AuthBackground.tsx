import React from "react";

export const AuthBackground: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    return (
        <div className="relative flex items-center justify-center min-h-screen p-4 overflow-hidden bg-black">
            <div className="absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-blue-500/20 via-cyan-500/20 to-green-500/20 animate-gradient-x" />
            </div>
            <div className="relative z-10 w-full max-w-md">{children}</div>
        </div>
    );
};
