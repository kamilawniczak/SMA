import { useState } from "react";
import { ConversationControls } from "./ConversationControls";
import { UserSection } from "./UserSection";

export default function Navbar() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <header className="relative z-10 w-full border-b">
            <UserSection isOpen={isOpen} setIsOpen={setIsOpen} />
            <ConversationControls isOpen={isOpen} />
        </header>
    );
}
