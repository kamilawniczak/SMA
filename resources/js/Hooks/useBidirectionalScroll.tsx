import { DirectionType } from "@/Context/ChatContext";
import { useCallback, useEffect, useState } from "react";
import { useAxiosRequest } from "./useAxiosRequest";

export interface UseBidirectionalScrollReturn<T> {
    data: T[];
    setData: React.Dispatch<React.SetStateAction<T[]>>;
    isLoading: boolean;
    isInitialLoad: boolean;
    hasMoreNewer: boolean;
    hasMoreOlder: boolean;
    loadNewer: () => void;
    loadOlder: () => void;
    reset: () => void;
    emptyStateMessage: string;
    search: {
        term: string;
        setTerm: (term: string) => void;
        currentMatch: number;
        totalMatches: number;
        nextMatch?: () => void;
        previousMatch?: () => void;
    };
}

type SearchMode = "jumpToMatch" | "filteredOnly";

interface UseBidirectionalScrollOptions<T> {
    url: string;
    initialParams?: Record<string, any>;
    searchMode: SearchMode;
    transformData?: (data: T[]) => T[];
    onNewData?: (data: T[]) => void;
    noMatches?: string;
    noMessages?: string;
}

interface ApiResponse<T> {
    data: T[];
    direction: DirectionType;
    metadata: {
        reached_newest: boolean;
        reached_oldest: boolean;
        total_count?: number;
        totalMatches?: number;
        currentMatch?: number;
        isSearchMode?: boolean;
    };
}
const MESSAGE_LIMIT = 100;

export function useBidirectionalScroll<T extends { id: number }>({
    url,
    initialParams = {},
    searchMode,
    transformData,
    onNewData,
    noMatches = "No matching elements found",
    noMessages = "No messages in conversation",
}: UseBidirectionalScrollOptions<T>): UseBidirectionalScrollReturn<T> {
    const [data, setData] = useState<T[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [matchPosition, setMatchPosition] = useState(0);
    const [totalMatches, setTotalMatches] = useState(0);
    const [hasMoreNewer, setHasMoreNewer] = useState(true);
    const [hasMoreOlder, setHasMoreOlder] = useState(true);

    const [isInitialLoad, setIsInitialLoad] = useState(true);
    const [emptyStateMessage, setEmptyStateMessage] = useState("");
    // console.log(hasMoreNewer, hasMoreOlder);
    const { execute, isLoading } = useAxiosRequest<Record<string, any>, ApiResponse<T>>({
        url,
        method: "get",

        onSuccess: (response) => {
            const { data: newData, metadata, direction } = response.data.data.original;

            const transformedData = transformData ? transformData(newData) : newData;

            setIsInitialLoad(false);
            if (metadata.isSearchMode) {
                setData(transformedData);
            }

            setData((prev) => {
                const existingIds = new Map(prev.map((item) => [item.id, item]));
                const newItems = transformedData.filter((item) => !existingIds.has(item.id));
                if (direction === "newer") {
                    const combinedData = [...prev, ...newItems].sort((a, b) => a.id - b.id);
                    return combinedData.length > MESSAGE_LIMIT ? combinedData.slice(-MESSAGE_LIMIT) : combinedData;
                }
                if (direction === "older") {
                    const combinedData = [...newItems, ...prev].sort((a, b) => a.id - b.id);
                    return combinedData.length > MESSAGE_LIMIT ? combinedData.slice(0, MESSAGE_LIMIT) : combinedData;
                }

                return transformedData;
            });

            if (metadata.isSearchMode) {
                setTotalMatches(metadata?.totalMatches || 0);
            }

            setHasMoreNewer(!metadata.reached_newest);
            setHasMoreOlder(!metadata.reached_oldest);
            onNewData?.(transformedData);
        },
    });

    useEffect(() => {
        if (data.length === 0) {
            setEmptyStateMessage(searchTerm ? noMatches : noMessages);
        } else {
            setEmptyStateMessage("");
        }
    }, [data, searchTerm, url]);

    const loadMore = useCallback(
        async (direction: DirectionType) => {
            if (isLoading) return;

            const referenceId = direction === "newer" ? data[data.length - 1]?.id : data[0]?.id;

            const params = {
                ...initialParams,
                direction,
                referenceId,
                searchTerm,
                searchMode,
            };

            await execute(params);
        },
        [execute, initialParams, searchMode, searchTerm, isLoading, data],
    );

    const search = useCallback(
        (term: string) => {
            setSearchTerm(term);
            setMatchPosition(0);
            setIsInitialLoad(true);

            if (term) {
                execute({
                    ...initialParams,
                    searchTerm: term,
                    searchMode,
                    isSearchMode: true,
                });
            } else {
                setTotalMatches(0);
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
                searchMode,
                isSearchMode: true,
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
                searchMode,
                isSearchMode: true,
            });
        }
    }, [execute, matchPosition, searchTerm, initialParams]);

    const reset = useCallback(() => {
        setData([]);
        setSearchTerm("");
        setMatchPosition(0);
        setTotalMatches(0);
        setHasMoreNewer(true);
        setHasMoreOlder(true);
        setIsInitialLoad(true);
        setEmptyStateMessage("");
        execute(initialParams);
    }, [execute, initialParams]);

    return {
        data,
        setData,
        isLoading,
        isInitialLoad,
        hasMoreNewer,
        hasMoreOlder,
        loadNewer: () => loadMore("newer"),
        loadOlder: () => loadMore("older"),
        reset,
        emptyStateMessage,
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
