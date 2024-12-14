import { useEffect, useRef } from "react";

interface WhenVisibleProps {
    onVisible: () => void;
    children: React.ReactNode;
}

export default function WhenVisible({ onVisible, children }: WhenVisibleProps) {
    const elementRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        onVisible();
                    }
                });
            },
            { threshold: 0.1 },
        );

        if (elementRef.current) {
            observer.observe(elementRef.current);
        }

        return () => {
            if (elementRef.current) {
                observer.unobserve(elementRef.current);
            }
        };
    }, [onVisible]);

    return <div ref={elementRef}>{children}</div>;
}
