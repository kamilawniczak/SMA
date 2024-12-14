import { useState } from "react";
import axios from "axios";
import { PaginatedData } from "@/types";

interface FetchMessagesOptions {
    page?: number;
}
interface UsePaginatedDataOptions<T> {
    url: string;
    initialPage?: number;
    onNewData?: (newData: T[]) => void;
    transformData?: (data: T[]) => T[];
    combineData?: (oldData: T[], newData: T[]) => T[];
}

export const usePaginatedData = <T>({
    url,
    initialPage = 1,
    onNewData,
    transformData,
    combineData,
}: UsePaginatedDataOptions<T>) => {
    const [data, setData] = useState<T[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [currentPage, setCurrentPage] = useState(initialPage);
    const [hasMorePages, setHasMorePages] = useState(true);

    const fetchData = async (options: FetchMessagesOptions = {}) => {
        if (isLoading || !hasMorePages) return;

        const { page = currentPage } = options;

        setIsLoading(true);
        try {
            const response = await axios.get(url, {
                params: { page },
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
                setCurrentPage(currentPageFromResponse + 1);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const resetData = () => {
        setData([]);
        setCurrentPage(initialPage);
        setHasMorePages(true);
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
