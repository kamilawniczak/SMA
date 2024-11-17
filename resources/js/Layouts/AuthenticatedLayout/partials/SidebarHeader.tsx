import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "../../../Components/ui/avatar";

export default function SidebarHeader() {
    return (
        <div className="flex items-center px-4 overflow-hidden border-b min-h-16">
            <Avatar className="w-12 h-12">
                <AvatarImage
                    src="/images/sma_logo.png"
                    className="object-cover w-full h-full"
                />
                <AvatarFallback>SMAHUB</AvatarFallback>
            </Avatar>
            <h1 className="ml-4 font-sans text-2xl font-semibold text-transparent whitespace-nowrap bg-gradient-to-r from-blue-500 via-cyan-500 to-green-500 bg-clip-text">
                SMAHUB
            </h1>
        </div>
    );
}
