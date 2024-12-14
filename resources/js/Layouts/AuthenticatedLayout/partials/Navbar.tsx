import { Button } from "@/Components/ui/button";

import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import DropdownMenu from "../../../Components/DropdownMenu";
import SwitchButton from "../../Components/SwitchButton";
import { router, usePage } from "@inertiajs/react";

export default function Navbar() {
    const { user } = usePage().props.auth;
    return (
        <header className="flex items-center justify-between px-6 transition-all duration-300 border-b min-h-16 bg-background">
            <div className="flex items-center gap-2">
                <span className="font-semibold">
                    {user.name} {user.surname}
                </span>
            </div>
            <div className="flex items-center gap-2">
                <SwitchButton />
                <DropdownMenu
                    options={[
                        {
                            label: "Profile",
                            onSelect: () => {
                                router.visit(route("profile.edit", user.id));
                            },
                        },
                        {
                            label: "Settings",
                            onSelect: () => {
                                router.visit(route("users.index"));
                            },
                        },
                        {
                            label: "Logout",
                            onSelect: () => {
                                router.get(route("logout"));
                            },
                        },
                    ]}
                >
                    <Button
                        variant="ghost"
                        className="relative rounded-full size-12"
                    >
                        <Avatar>
                            <AvatarImage
                                src="/images/placeholder.svg"
                                alt="User"
                            />
                            <AvatarFallback>JD</AvatarFallback>
                        </Avatar>
                    </Button>
                </DropdownMenu>
            </div>
        </header>
    );
}
