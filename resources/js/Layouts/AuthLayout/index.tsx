import React from "react";
import { AuthBackground } from "./partials/AuthBackground";
import { Head } from "@inertiajs/react";

export default function AuthLayout({
    children,
    title,
}: {
    children: React.ReactNode;
    title: string;
}) {
    return (
        <AuthBackground>
            <Head title={title} />
            {children}
        </AuthBackground>
    );
}
