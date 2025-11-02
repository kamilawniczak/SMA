import { Loader } from "lucide-react";
import React from "react";
import InfiniteScroll from "react-infinite-scroll-component";

export default function ListInfiniteScroll(props: Props) {
    const handleNext = () => {
        props.fetchNext();
    };

    return (
        <InfiniteScroll
            next={handleNext}
            loader={
                <div className="flex items-center justify-center py-6">
                    <Loader type="TailSpin" width={64} />
                </div>
            }
            scrollableTarget={props.scrollableTarget}
            style={{ overflow: "unset" }}
            dataLength={props.dataLength}
            hasMore={props.hasMore}
        >
            {props.children}
        </InfiniteScroll>
    );
}

export interface Props {
    fetchNext: () => void;
    scrollableTarget?: string;
    dataLength: number;
    hasMore: boolean;
    children: React.ReactNode;
}
