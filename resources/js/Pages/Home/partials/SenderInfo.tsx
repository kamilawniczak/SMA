export default function SenderInfo({ sender, timestamp }: SenderInfoProps) {
    return (
        <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{sender}</span>
            <span className="text-xs text-muted-foreground">{timestamp}</span>
        </div>
    );
}

interface SenderInfoProps {
    sender: string;
    timestamp: string;
}
