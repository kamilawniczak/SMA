import { DirectionType } from "@/Context/ChatContext";
import { useState } from "react";
import { useAxiosRequest } from "./useAxiosRequest";

const MESSAGE_LIMIT = 150;

interface ApiResponse<T> {
    data: T[];
    direction: DirectionType;
    meta: {
        reached_newest: boolean;
        reached_oldest: boolean;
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
}: useBidirectionalInfiniteScrollOptions<T>) => {
    const [data, setData] = useState<T[]>([]);
    const [direction, setDirection] = useState<DirectionType>("older");
    const [reachedNewest, setReachedNewest] = useState(false);
    const [reachedOldest, setReachedOldest] = useState(false);

    const { execute, isLoading } = useAxiosRequest<Record<string, any>, ApiResponse<T>>({
        url,
        method: "get",
        onSuccess: (response) => {
            const { data: newData, direction, meta } = response.data;
            const transformedData = transformData ? transformData(newData) : newData;

            setData((prevData) => {
                const isNewer = direction === "newer";

                const uniqueNewData = transformedData.filter(
                    (newItem) => !prevData.some((existingItem) => existingItem.id === newItem.id),
                );

                let combinedData = isNewer ? [...prevData, ...uniqueNewData] : [...uniqueNewData, ...prevData];

                if (combinedData.length > MESSAGE_LIMIT) {
                    if (isNewer) {
                        combinedData = combinedData.slice(-MESSAGE_LIMIT);
                    } else {
                        combinedData = combinedData.slice(0, MESSAGE_LIMIT);
                    }
                }

                const sortedData = combinedData.toSorted((a, b) => a.id - b.id);

                onNewData?.(sortedData);
                return sortedData;
            });

            const { reached_newest, reached_oldest } = meta;

            if (meta.reached_oldest !== reachedOldest) {
                setReachedOldest(reached_oldest);
            }
            if (meta.reached_newest !== reachedNewest) {
                setReachedNewest(reached_newest);
            }
        },
    });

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

    const loadOlder = () => loadMessages("older");
    const loadNewer = () => loadMessages("newer");

    const resetData = () => {
        setData([]);
        setReachedNewest(false);
        setReachedOldest(false);
    };

    return {
        data,
        setData,
        isLoading,
        reachedNewest,
        reachedOldest,
        loadOlder,
        loadNewer,
        resetData,
        direction,
    };
};
