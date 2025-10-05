import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/Components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/Components/ui/tabs";
import AdminLayout from "@/Layouts/AdminLayout";
import { cn } from "@/lib/utils";
import { User } from "@/types/model";
import { DeleteAccountForm } from "./partials/EditPage/DeleteAccountForm";
import { PasswordChangeForm } from "./partials/EditPage/PasswordChangeForm";
import { PersonalInfoForm } from "./partials/EditPage/PersonalInfoForm";
import { SettingsSection } from "./partials/EditPage/SettingsSection";

type SettingsSectionType = {
    id: string;
    title: string;
    description: string;
    component: React.ReactNode;
};

export default function Edit({ user }: { user: User }) {
    const settingsSections: SettingsSectionType[] = [
        {
            id: "personal-info",
            title: "Personal Information",
            description: "Update your personal details",
            component: <PersonalInfoForm user={user} />,
        },
        {
            id: "password",
            title: "Change Password",
            description: "Update your password",
            component: <PasswordChangeForm user={user} />,
        },
        {
            id: "delete-account",
            title: "Delete Account",
            description: "Permanently delete your account",
            component: <DeleteAccountForm user={user} />,
        },
    ];

    return (
        <AdminLayout title="Profile">
            <div className="container py-10 mx-auto">
                <Card className="w-full max-w-4xl mx-auto">
                    <CardHeader>
                        <CardTitle className="text-3xl font-bold text-transparent bg-gradient-to-r from-blue-500 via-cyan-500 to-green-500 bg-clip-text">
                            Profile Settings
                        </CardTitle>
                        <CardDescription>Manage your account settings and preferences.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Tabs defaultValue={settingsSections[0].id} className="w-full">
                            <TabsList className={cn("grid w-full ", "grid-cols-3")}>
                                {settingsSections.map((section) => (
                                    <TabsTrigger key={section.id} value={section.id}>
                                        {section.title}
                                    </TabsTrigger>
                                ))}
                            </TabsList>
                            {settingsSections.map((section) => (
                                <TabsContent key={section.id} value={section.id}>
                                    <SettingsSection
                                        id={section.id}
                                        title={section.title}
                                        description={section.description}
                                    >
                                        {section.component}
                                    </SettingsSection>
                                </TabsContent>
                            ))}
                        </Tabs>
                    </CardContent>
                </Card>
            </div>
        </AdminLayout>
    );
}
