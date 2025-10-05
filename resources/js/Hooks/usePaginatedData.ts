import { PaginatedData } from "@/types";
import { useState } from "react";
import { useAxiosRequest } from "./useAxiosRequest";

export interface UsePaginatedDataReturn<T> {
    data: T[];
    setData: React.Dispatch<React.SetStateAction<T[]>>;
    isLoading: boolean;
    hasMorePages: boolean;
    fetchData: (additionalParams?: Record<string, any>) => Promise<void>;
    resetData: () => void;
}

interface UsePaginatedDataOptions<T> {
    url: string;
    initialParams?: Record<string, any>;
    onNewData?: (newData: T[]) => void;
    transformData?: (data: T[]) => T[];
    combineData?: (oldData: T[], newData: T[]) => T[];
}

export const usePaginatedData = <T>({
    url,
    initialParams = {},
    onNewData,
    transformData,
    combineData,
}: UsePaginatedDataOptions<T>): UsePaginatedDataReturn<T> => {
    const [data, setData] = useState<T[]>([]);
    const [hasMorePages, setHasMorePages] = useState(true);
    const [params, setParams] = useState<Record<string, any>>({
        page: 1,
        ...initialParams,
    });

    const { execute, isLoading } = useAxiosRequest<Record<string, any>, PaginatedData<T>>({
        url,
        method: "get",
        onSuccess: (response) => {
            const paginatedData = response.data;
            let newData: T[] = paginatedData.data;

            if (transformData) {
                newData = transformData(newData);
            }

            if (newData && newData.length > 0) {
                setData((prevData) => {
                    const combinedData = combineData ? combineData(prevData, newData) : [...prevData, ...newData];

                    onNewData?.(combinedData);
                    return combinedData;
                });
            }

            const lastPage = paginatedData.last_page;
            const currentPageFromResponse = paginatedData.current_page;

            if (currentPageFromResponse >= lastPage) {
                setHasMorePages(false);
            } else {
                setParams((currParams) => ({
                    ...currParams,
                    page: currentPageFromResponse + 1,
                }));
            }
        },
    });

    const fetchData = async (additionalParams: Record<string, any> = {}) => {
        if (isLoading || !hasMorePages) return;

        const mergedParams = { ...params, ...additionalParams };
        await execute(mergedParams);
    };

    const resetData = () => {
        setData([]);
        setHasMorePages(true);
        setParams({ ...initialParams });
    };

    return {
        data,
        setData,
        isLoading,
        hasMorePages,
        fetchData,
        resetData,
    };
};
