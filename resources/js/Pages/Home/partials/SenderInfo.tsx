import { UserResource } from "@/types/model";

export default function SenderInfo({ sender, timestamp }: SenderInfoProps) {
    const fullName = `${sender.name} ${sender.surname}`;
    return (
        <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{fullName}</span>
            <span className="text-xs text-muted-foreground">{timestamp}</span>
        </div>
    );
}

interface SenderInfoProps {
    sender: UserResource;
    timestamp: string;
}
