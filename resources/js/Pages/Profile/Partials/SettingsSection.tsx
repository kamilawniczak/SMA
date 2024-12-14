import React from "react";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/Components/ui/card";

type SettingsSectionProps = {
    id: string;
    title: string;
    description: string;
    children: React.ReactNode;
};

export const SettingsSection: React.FC<SettingsSectionProps> = ({
    title,
    description,
    children,
}) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>{title}</CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent>{children}</CardContent>
        </Card>
    );
};
