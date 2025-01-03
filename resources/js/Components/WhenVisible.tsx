import { cn } from "@/lib/utils";
import { useEffect, useRef } from "react";

interface WhenVisibleProps {
    onVisible: (element: HTMLDivElement) => void;
    children?: React.ReactNode;
    rootMargin?: string;
    threshold?: number | number[];
    once?: boolean;
    className?: string;
    hidden?: boolean;
}

export default function WhenVisible({
    onVisible,
    children,
    rootMargin = "0px",
    threshold = 0.1,
    once = false,
    className = "",
    hidden = false,
}: WhenVisibleProps) {
    const elementRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && elementRef.current) {
                        onVisible(elementRef.current);
                        if (once && elementRef.current) {
                            observer.unobserve(elementRef.current);
                        }
                    }
                });
            },
            {
                threshold,
                rootMargin,
            },
        );

        if (elementRef.current) {
            observer.observe(elementRef.current);
        }

        return () => {
            if (elementRef.current) {
                observer.unobserve(elementRef.current);
            }
        };
    }, [onVisible, rootMargin, threshold, once]);

    return (
        <div ref={elementRef} className={cn(className, hidden && "hidden")}>
            {children}
        </div>
    );
}
