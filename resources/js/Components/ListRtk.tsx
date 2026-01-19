import ListInfiniteScroll from "@/Layouts/ConversationsLayout/partials/ListInfiniteScroll";
import clsx from "clsx";
import { Inbox } from "lucide-react";
import React, { useCallback, useEffect, useRef } from "react";
import { usePromiseTracker } from "react-promise-tracker";
import Spinner from "./Spinner";

export default function ListRtk({
    scrollableTarget,
    item,
    rtkQuery,
    paramsRtkQuery,
    dataKey,
    height = "h-44",
    extraItemProps,
    testIdName,
    children,
    getAllResults,
    itemDivClassName,
    onTotalRows,
    autoFillViewport = true,
    maxAutoFillAttempts = 2,
}: Props) {
    const { promiseInProgress } = usePromiseTracker({ area: "list" });
    const { data, fetchNextPage, isLoading, isFetching } = rtkQuery(paramsRtkQuery);

    const itemsRef = useRef<any[]>([]);
    const loadingNextRef = useRef(false);
    const containerRef = useRef<HTMLDivElement | null>(null);
    const autoFillAttemptsRef = useRef(0);
    const userScrolledRef = useRef(false);

    const allResults = [...new Set(data?.pages?.flatMap((page) => page?.[dataKey]) ?? [])];

    const lastPage = data?.pages?.at(-1);
    const totalCount = lastPage?.count ?? allResults.length;

    const hasMore = useCallback((): boolean => {
        if (!lastPage) return false;
        if (lastPage?.count !== undefined) {
            return lastPage.count > allResults.length;
        }
        return lastPage?.links?.next !== null;
    }, [lastPage, allResults.length]);

    useEffect(() => {
        onTotalRows?.(totalCount);
    }, [onTotalRows, totalCount]);

    useEffect(() => {
        getAllResults?.(allResults);
    }, [getAllResults, allResults]);

    useEffect(() => {
        if (!isFetching) {
            loadingNextRef.current = false;
        }
    }, [isFetching]);

    const safeFetchNext = useCallback(() => {
        if (loadingNextRef.current) return;
        if (!hasMore()) return;
        loadingNextRef.current = true;
        fetchNextPage();
    }, [hasMore, fetchNextPage]);

    const setItemRef = (element, index) => {
        itemsRef.current[index] = element;
    };

    useEffect(() => {
        const scrollableElement = scrollableTarget && document.getElementById(scrollableTarget);

        if (!scrollableElement) return;

        const handleFirstScroll = () => {
            userScrolledRef.current = true;
        };

        scrollableElement.addEventListener("scroll", handleFirstScroll, { once: true });
        return () => {
            scrollableElement.removeEventListener("scroll", handleFirstScroll);
        };
    }, [scrollableTarget]);

    useEffect(() => {
        if (!autoFillViewport) return;
        if (userScrolledRef.current) return;
        if (isLoading) return;
        if (isFetching) return;
        if (!hasMore()) return;

        const el = containerRef.current;
        if (!el) return;
        if (el.scrollHeight <= el.clientHeight && autoFillAttemptsRef.current < maxAutoFillAttempts) {
            autoFillAttemptsRef.current++;
            safeFetchNext();
        }
    }, [
        allResults.length,
        isFetching,
        isLoading,
        hasMore,
        autoFillViewport,
        maxAutoFillAttempts,
        safeFetchNext,
        userScrolledRef,
    ]);

    useEffect(() => {
        autoFillAttemptsRef.current = 0;
        userScrolledRef.current = false;
    }, [paramsRtkQuery]);

    const renderListContent = () => {
        if (typeof children === "function") {
            return children(allResults);
        }

        return allResults.map((dataItem, index) => {
            const key = dataItem?.id ?? index;
            return (
                <div
                    key={key}
                    ref={(el) => setItemRef(el, index)}
                    className={clsx("w-full overflow-hidden", itemDivClassName)}
                >
                    {React.createElement(item, {
                        id: key,
                        item: dataItem,
                        extraItemProps,
                        allResults,
                        testId: `item-${testIdName ? testIdName + "-" + index : index}`,
                        isFetching,
                    })}
                </div>
            );
        });
    };

    return (
        <div
            id={scrollableTarget}
            ref={containerRef}
            className={clsx("flex w-full flex-col", height, scrollableTarget && "overflow-auto has-custom-scrollbar")}
            style={{ scrollbarGutter: "auto" }}
        >
            {promiseInProgress || isLoading ? (
                <Spinner />
            ) : allResults.length > 0 ? (
                <ListInfiniteScroll
                    scrollableTarget={scrollableTarget ?? "scrollableDiv"}
                    fetchNext={safeFetchNext}
                    hasMore={hasMore()}
                    dataLength={allResults.length}
                >
                    {renderListContent()}
                </ListInfiniteScroll>
            ) : (
                <div className="flex flex-col items-center justify-center flex-1 h-full gap-2 text-center">
                    <Inbox className="w-12 h-12 text-muted-foreground/60" strokeWidth={1.5} />
                    <p className="text-lg font-medium text-foreground">No Results</p>
                </div>
            )}
        </div>
    );
}

type BaseProps<TItem> = {
    scrollableTarget?: string;
    rtkQuery: any;
    paramsRtkQuery: object;
    dataKey?: string;
    height?: string;
    testIdName?: string;
    getAllResults?: (allResults: TItem[]) => void;
    provideTag?: string;
    itemDivClassName?: string;
    onTotalRows?: (totalRows: number) => void;
    autoFillViewport?: boolean;
    maxAutoFillAttempts?: number;
};

type WithRenderer<TItem, TExtra = any> = BaseProps<TItem> & {
    item: any;
    extraItemProps?: TExtra;
    children?: undefined;
};

type WithChildren<TItem> = BaseProps<TItem> & {
    children: (allResults: TItem[]) => React.ReactNode;
    item?: never;
    extraItemProps?: never;
};
export type Props<TItem = any, TExtra = any> = WithRenderer<TItem, TExtra> | WithChildren<TItem>;
