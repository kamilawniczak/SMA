import { Button } from "@/Components/ui/button";
import { Input } from "@/Components/ui/input";
import { useChat } from "@/Context/ChatContext";
import { ChevronDown, ChevronUp, Search } from "lucide-react";

export function MessageSearch() {
    const {
        messages: { search },
    } = useChat();

    const { term, setTerm, totalMatches, previousMatch, nextMatch, currentMatch } = search || {};

    return (
        <div className="flex items-center flex-grow gap-4">
            <div className="relative flex-grow">
                <Input
                    type="text"
                    placeholder="Search messages..."
                    className="w-full pl-8 h-9"
                    value={term}
                    onChange={(e) => setTerm(e.target.value)}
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
                            onClick={previousMatch}
                            disabled={currentMatch <= 1}
                        >
                            <ChevronDown />
                        </Button>
                        <Button
                            variant="outline"
                            size="icon"
                            className="size-9"
                            onClick={nextMatch}
                            disabled={currentMatch >= totalMatches}
                        >
                            <ChevronUp />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
