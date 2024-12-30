import DropdownMenu from "@/Components/DropdownMenu";
import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import { Button } from "@/Components/ui/button";
import { useChat } from "@/Context/ChatContext";
import { usePage } from "@inertiajs/react";
import { MoreVertical, X } from "lucide-react";
import SwitchButton from "../../Components/SwitchButton";
import { userSectionDropdownOptions } from "../constants";

interface UserSectionProps {
    isOpen: boolean;
    setIsOpen: (value: boolean) => void;
}

export function UserSection({ isOpen, setIsOpen }: UserSectionProps) {
    const { currentConversationId } = useChat();
    const { user } = usePage().props.auth;

    return (
        <div className="flex items-center justify-between px-4 min-h-16">
            <div className="flex items-center gap-2">
                {!!currentConversationId && (
                    <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)}>
                        {isOpen ? <X className="size-4" /> : <MoreVertical className="size-4" />}
                    </Button>
                )}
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
                            <AvatarFallback>JD</AvatarFallback>
                        </Avatar>
                    </Button>
                </DropdownMenu>
            </div>
        </div>
    );
}
