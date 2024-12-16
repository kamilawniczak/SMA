import { PaginatedData } from "@/types";
import axios from "axios";
import { useState } from "react";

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
}: UsePaginatedDataOptions<T>) => {
    const [data, setData] = useState<T[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [hasMorePages, setHasMorePages] = useState(true);
    const [params, setParams] = useState<Record<string, any>>({
        page: 1,
        ...initialParams,
    });

    const fetchData = async (additionalParams: Record<string, any> = {}) => {
        if (isLoading || !hasMorePages) return;

        const mergedParams = { ...params, ...additionalParams };
        setIsLoading(true);
        try {
            const response = await axios.get(url, {
                params: mergedParams,
            });

            const paginatedData: PaginatedData<T> = response.data;
            let newData: T[] = paginatedData.data;

            if (transformData) {
                newData = transformData(newData);
            }

            if (newData && newData.length > 0) {
                setData((prevData) => {
                    let combinedData: T[];

                    if (combineData) {
                        combinedData = combineData(prevData, newData);
                    } else {
                        combinedData = [...prevData, ...newData];
                    }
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
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setIsLoading(false);
        }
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
