import { Button } from "@/Components/ui/button";
import { Separator } from "@/Components/ui/separator";
import { cn } from "@/lib/utils";
import { Link, usePage } from "@inertiajs/react";

interface SidebarItemProps {
    data: {
        type: "item" | "separator";
        title: string;
        icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
        route: string;
    };
}

export default function SidebarItem({ data }: SidebarItemProps) {
    const { url } = usePage();

    const { title, icon: Icon, route } = data;

    const isActive = url === route;

    if (data.type === "separator") {
        return <Separator />;
    }

    return (
        <Button
            variant="ghost"
            className={cn("justify-start w-full", isActive && "bg-accent")}
            asChild
        >
            <Link href={route}>
                <Icon
                    style={{ width: "24px", height: "24px" }}
                    className="mr-5"
                />
                <span className="text-lg">{title}</span>
            </Link>
        </Button>
    );
}
