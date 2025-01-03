import { DirectionType } from "@/Context/ChatContext";
import { useState } from "react";
import { useAxiosRequest } from "./useAxiosRequest";

const MESSAGE_LIMIT = 150;

interface SearchState {
    term: string;
    setTerm: (term: string) => void;
    currentMatch: number;
    totalMatches: number;
    nextMatch: () => void;
    previousMatch: () => void;
}

export interface ScrollState<T> {
    data: T[];
    setData: (data: T[] | ((prev: T[]) => T[])) => void;
    resetData: () => void;
    isLoading: boolean;
    reachedNewest: boolean;
    reachedOldest: boolean;
    loadOlder: () => void;
    loadNewer: () => void;
    loadInitialMessages: () => void;
    direction: DirectionType;
    search: SearchState;
    isInitialLoading: boolean;
}

interface ApiResponse<T> {
    data: T[];
    direction: DirectionType;
    meta: {
        reached_newest: boolean;
        reached_oldest: boolean;
        total_count?: number;
        totalMatches?: number;
    };
}

interface useBidirectionalInfiniteScrollOptions<T> {
    url: string;
    initialParams?: Record<string, any>;
    onNewData?: (newData: T[]) => void;
    transformData?: (data: T[]) => T[];
}

export const useBidirectionalInfiniteScroll = <T extends { id: number }>({
    url,
    initialParams = {},
    onNewData,
    transformData,
}: useBidirectionalInfiniteScrollOptions<T>): ScrollState<T> => {
    const [data, setData] = useState<T[]>([]);
    const [direction, setDirection] = useState<DirectionType>("older");
    const [reachedNewest, setReachedNewest] = useState(false);
    const [reachedOldest, setReachedOldest] = useState(false);
    const [isInitialLoading, setIsInitialLoading] = useState(true);

    const [searchTerm, setSearchTerm] = useState("");
    const [matchPosition, setMatchPosition] = useState(0);
    const [totalMatches, setTotalMatches] = useState(0);

    const { execute, isLoading } = useAxiosRequest<Record<string, any>, ApiResponse<T>>({
        url,
        method: "get",
        onSuccess: (response) => {
            const { data: newData, direction, meta } = response.data;
            const transformedData = transformData ? transformData(newData) : newData;

            onNewData?.(transformedData);

            if (meta.totalMatches !== undefined) {
                setTotalMatches(meta.totalMatches);
                setData(transformedData);
            } else {
                setData((prevData) => {
                    const isNewer = direction === "newer";
                    const uniqueNewData = transformedData.filter(
                        (newItem) => !prevData.some((existingItem) => existingItem.id === newItem.id),
                    );
                    let combinedData = isNewer ? [...prevData, ...uniqueNewData] : [...uniqueNewData, ...prevData];
                    if (combinedData.length > MESSAGE_LIMIT) {
                        combinedData = isNewer
                            ? combinedData.slice(-MESSAGE_LIMIT)
                            : combinedData.slice(0, MESSAGE_LIMIT);
                    }
                    return combinedData.toSorted((a, b) => a.id - b.id);
                });
            }

            setIsInitialLoading(false);
            setReachedOldest(meta.reached_oldest ?? reachedOldest);
            setReachedNewest(meta.reached_newest ?? reachedNewest);
        },
    });

    const search = (term: string) => {
        setSearchTerm(term);
        setMatchPosition(0);
        if (term) {
            execute({ searchTerm: term });
        } else {
            execute({
                ...initialParams,
            });
        }
    };

    const nextMatch = () => {
        if (matchPosition < totalMatches - 1) {
            setMatchPosition((prev) => prev + 1);
            execute({ searchTerm, matchPosition: matchPosition + 1 });
        }
    };

    const previousMatch = () => {
        if (matchPosition > 0) {
            setMatchPosition((prev) => prev - 1);
            execute({ searchTerm, matchPosition: matchPosition - 1 });
        }
    };

    const loadMessages = (direction: DirectionType = "older") => {
        if (isLoading) return;
        if (reachedNewest && direction === "newer") return;
        if (reachedOldest && direction === "older") return;

        setDirection(direction);
        const isNewer = direction === "newer";
        const referenceMessage = isNewer ? data[data.length - 1] : data[0];

        const params = {
            ...initialParams,
            ...(data.length > 0 && {
                [isNewer ? "newer_id" : "older_id"]: referenceMessage?.id,
            }),
        };

        execute(params);
    };

    const loadInitialMessages = () => {
        setIsInitialLoading(true);

        resetData();

        execute({
            ...initialParams,
        });
    };

    const resetData = () => {
        setData([]);
        setDirection("older");
        setReachedNewest(false);
        setReachedOldest(false);
        setSearchTerm("");
        setMatchPosition(0);
        setTotalMatches(0);
    };

    return {
        data,
        setData,
        resetData,
        isLoading,
        reachedNewest,
        reachedOldest,
        loadOlder: () => loadMessages("older"),
        loadNewer: () => loadMessages("newer"),
        loadInitialMessages,
        direction,
        isInitialLoading,
        search: {
            term: searchTerm,
            setTerm: search,
            currentMatch: matchPosition + 1,
            totalMatches,
            nextMatch,
            previousMatch,
        },
    };
};
