import { cn } from "@/lib/utils";
import { LucideIcon } from "lucide-react";

interface EmptyStateProps {
    icon?: LucideIcon;
    title: string;
    description?: string;
    className?: string;
    iconClassName?: string;
}

export default function EmptyState({ icon: Icon, title, description, className, iconClassName }: EmptyStateProps) {
    return (
        <div className={cn("flex flex-col items-center justify-center p-8 text-center", className)}>
            <div className="text-muted-foreground">
                {Icon && <Icon className={cn("w-12 h-12 mx-auto mb-4", iconClassName)} />}
                <h3 className="text-lg font-medium">{title}</h3>
                {description && <p className="text-sm">{description}</p>}
            </div>
        </div>
    );
}
