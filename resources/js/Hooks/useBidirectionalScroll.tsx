import { useCallback, useState } from "react";
import { useAxiosRequest } from "./useAxiosRequest";

type SearchMode = "jumpToMatch" | "filterOnly";

interface UseBidirectionalScrollOptions<T> {
    url: string;
    initialParams?: Record<string, any>;
    searchMode: SearchMode;
    transformData?: (data: T[]) => T[];
    onNewData?: (data: T[]) => void;
}

export function useBidirectionalScroll<T extends { id: number }>({
    url,
    initialParams = {},
    searchMode,
    transformData,
    onNewData,
}: UseBidirectionalScrollOptions<T>) {
    const [items, setItems] = useState<T[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [matchPosition, setMatchPosition] = useState(0);
    const [totalMatches, setTotalMatches] = useState(0);
    const [hasMoreNewer, setHasMoreNewer] = useState(true);
    const [hasMoreOlder, setHasMoreOlder] = useState(true);

    const { execute, isLoading, error } = useAxiosRequest<
        Record<string, any>,
        {
            data: T[];
            direction?: "newer" | "older";
            metadata: {
                reached_newest: boolean;
                reached_oldest: boolean;
                totalMatches?: number;
            };
        }
    >({
        url,
        method: "get",

        onSuccess: (response) => {
            const { data: rawData, metadata, direction } = response.data;
            const transformedData = transformData ? transformData(rawData) : rawData;

            if (searchTerm) {
                if (searchMode === "jumpToMatch") {
                    setItems(transformedData);
                    setTotalMatches(metadata.totalMatches || 0);
                } else {
                    setItems((prev) => {
                        if (direction === "newer") {
                            return [...prev, ...transformedData];
                        } else if (direction === "older") {
                            return [...transformedData, ...prev];
                        }
                        return transformedData;
                    });
                }
            } else {
                setItems((prev) => {
                    const existingIds = new Map(prev.map((item) => [item.id, item]));

                    if (direction === "newer") {
                        const newItems = transformedData.filter((item) => !existingIds.has(item.id));
                        return [...prev, ...newItems];
                    } else if (direction === "older") {
                        const newItems = transformedData.filter((item) => !existingIds.has(item.id));
                        return [...newItems, ...prev];
                    }

                    return transformedData;
                });
            }

            setHasMoreNewer(!metadata.reached_newest);
            setHasMoreOlder(!metadata.reached_oldest);
            onNewData?.(transformedData);
        },
    });

    const loadMore = useCallback(
        (direction: "newer" | "older") => {
            if (isLoading) return;

            const referenceId = direction === "newer" ? items[items.length - 1]?.id : items[0]?.id;

            const params = {
                ...initialParams,
                direction,
                referenceId,
                ...(searchTerm && { searchTerm }),
            };

            execute(params);
        },
        [execute, initialParams, searchTerm, isLoading, items],
    );

    const search = useCallback(
        (term: string) => {
            setSearchTerm(term);
            setMatchPosition(0);

            if (term) {
                execute({
                    ...initialParams,
                    searchTerm: term,
                    ...(searchMode === "jumpToMatch" && { includeContext: true }),
                });
            } else {
                execute(initialParams);
            }
        },
        [execute, initialParams, searchMode],
    );

    const nextMatch = useCallback(() => {
        if (matchPosition < totalMatches - 1) {
            setMatchPosition((prev) => prev + 1);
            execute({
                ...initialParams,
                searchTerm,
                matchPosition: matchPosition + 1,
                includeContext: true,
            });
        }
    }, [execute, matchPosition, totalMatches, searchTerm, initialParams]);

    const previousMatch = useCallback(() => {
        if (matchPosition > 0) {
            setMatchPosition((prev) => prev - 1);
            execute({
                ...initialParams,
                searchTerm,
                matchPosition: matchPosition - 1,
                includeContext: true,
            });
        }
    }, [execute, matchPosition, searchTerm, initialParams]);

    const reset = useCallback(() => {
        setItems([]);
        setSearchTerm("");
        setMatchPosition(0);
        setTotalMatches(0);
        setHasMoreNewer(true);
        setHasMoreOlder(true);
        execute(initialParams);
    }, [execute, initialParams]);

    return {
        items,
        isLoading,
        hasMoreNewer,
        hasMoreOlder,
        loadNewer: () => loadMore("newer"),
        loadOlder: () => loadMore("older"),
        reset,
        search: {
            term: searchTerm,
            setTerm: search,
            currentMatch: matchPosition + 1,
            totalMatches,
            ...(searchMode === "jumpToMatch" && {
                nextMatch,
                previousMatch,
            }),
        },
    };
}
