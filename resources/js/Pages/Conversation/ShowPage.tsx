import { BidirectionalInfiniteScroll } from "@/Components/BidirectionalInfiniteScroll";
import ConversationsLayout from "@/Layouts/ConversationsLayout";
import { useState } from "react";

export default function ShowConservation() {
    const [items, setItems] = useState<number[]>([...Array(20)].map((_, i) => i));

    const loadMoreTop = async () => {
        // await new Promise((resolve) => setTimeout(resolve, 1000));
        const newItems = [...Array(10)].map((_, i) => items[0] - i - 1).sort((a, b) => a - b);
        setItems([...newItems, ...items]);
    };

    const loadMoreBottom = async () => {
        // await new Promise((resolve) => setTimeout(resolve, 1000));
        const newItems = [...Array(10)].map((_, i) => items[items.length - 1] + i + 1);
        setItems([...items, ...newItems]);
    };

    return (
        <BidirectionalInfiniteScroll
            items={items.map((item) => (
                <div className="p-4 border-b" id={`${item}`}>{`Item ${item}`}</div>
            ))}
            loadMoreTop={loadMoreTop}
            loadMoreBottom={loadMoreBottom}
            hasMoreTop={true}
            hasMoreBottom={true}
            height="h-full"
            className="border rounded"
            initialPosition="bottom"
        />
    );

    // return <BidirectionalInfiniteScroll />;
}
ShowConservation.layout = (page: React.ReactNode) => <ConversationsLayout children={page} title="Conversation" />;
