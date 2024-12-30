import DropdownMenu from "@/Components/DropdownMenu";

import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import SwitchButton from "@/Layouts/Components/SwitchButton";
import { userSectionDropdownOptions } from "@/Layouts/ConversationsLayout/constants";
import { usePage } from "@inertiajs/react";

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
                <DropdownMenu options={userSectionDropdownOptions(user.id)}>
                    <Button variant="ghost" className="relative rounded-full size-12">
                        <Avatar>
                            <AvatarImage src="/images/placeholder.svg" alt="User" />
                            <AvatarFallback>
                                {user.name[0]}
                                {user.surname[0]}
                            </AvatarFallback>
                        </Avatar>
                    </Button>
                </DropdownMenu>
            </div>
        </header>
    );
}
