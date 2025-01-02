import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { ChevronDown, ChevronUp, Search } from "lucide-react";

interface MessageSearchProps {
    totalMatches: number;
    currentMatch: number;
    onSearch: (term: string) => void;
    onPrevious: () => void;
    onNext: () => void;
}

export function MessageSearch({ totalMatches, currentMatch, onSearch, onPrevious, onNext }: MessageSearchProps) {
    return (
        <div className="flex items-center flex-grow gap-4">
            <div className="relative flex-grow ">
                <Input
                    type="text"
                    placeholder="Search messages..."
                    className="w-full pl-8 h-9"
                    onChange={(e) => onSearch(e.target.value)}
                />
                <Search className="absolute transform -translate-y-1/2 size-4 left-2 top-1/2 text-muted-foreground" />
            </div>

            {totalMatches > 0 && (
                <div className="inline-flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                        {currentMatch} of {totalMatches}
                    </span>
                    <div className="flex gap-1">
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-9"
                            onClick={onPrevious}
                            disabled={currentMatch <= 1}
                        >
                            <ChevronUp />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-9"
                            onClick={onNext}
                            disabled={currentMatch >= totalMatches}
                        >
                            <ChevronDown />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
