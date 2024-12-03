import { Button } from "@/Components/ui/button";

import { Avatar, AvatarFallback, AvatarImage } from "@/Components/ui/avatar";
import DropdownMenu from "../../../Components/DropdownMenu";
import SwitchButton from "../../Components/SwitchButton";

export default function Navbar() {
    return (
        <header className="flex items-center justify-between px-6 transition-all duration-300 border-b min-h-16 bg-background">
            <div className="flex items-center gap-2">
                <span className="font-semibold">Ashtyn Bashirian</span>
            </div>
            <div className="flex items-center gap-2">
                <SwitchButton />
                <DropdownMenu
                    options={[
                        { label: "Profile", onSelect: () => {} },
                        { label: "Settings", onSelect: () => {} },
                        { label: "Logout", onSelect: () => {} },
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
