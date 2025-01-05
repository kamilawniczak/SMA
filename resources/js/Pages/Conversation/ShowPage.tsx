import ConversationsLayout from "@/Layouts/ConversationsLayout";
import BidirectionalInfiniteScroll from "./partials/BidirectionalInfiniteScroll";

export default function ShowConservation() {
    const MAX_ITEMS = 150;
    // const [items, setItems] = useState<number[]>([...Array(20)].map((_, i) => i));
    // const [hasMoreTop, setHasMoreTop] = useState(true);
    // const [hasMoreBottom, setHasMoreBottom] = useState(true);

    // const loadMoreTop = async () => {
    //     // await new Promise((resolve) => setTimeout(resolve, 1000));
    //     const newItems = [...Array(10)].map((_, i) => items[0] - i - 1).sort((a, b) => a - b);

    //     let updatedItems = [...newItems, ...items];
    //     if (updatedItems.length > MAX_ITEMS) {
    //         setHasMoreTop(false);
    //         setHasMoreBottom(false);
    //         updatedItems = updatedItems.slice(0, MAX_ITEMS);
    //     }

    //     setItems(updatedItems);
    // };

    // const loadMoreBottom = async () => {
    //     // await new Promise((resolve) => setTimeout(resolve, 1000));
    //     const newItems = [...Array(10)].map((_, i) => items[items.length - 1] + i + 1);

    //     let updatedItems = [...items, ...newItems];
    //     if (updatedItems.length > MAX_ITEMS) {
    //         setHasMoreTop(false);
    //         setHasMoreBottom(false);
    //         updatedItems = updatedItems.slice(-MAX_ITEMS);
    //     }

    //     setItems(updatedItems);
    // };
    // const { currentConversation } = useChat();
    // const {
    //     items: messages,
    //     isLoading,
    //     reset,
    //     hasMoreNewer,
    //     hasMoreOlder,
    //     loadNewer,
    //     loadOlder,
    //     search,
    // } = useBidirectionalScroll<MessageType>({
    //     url: route("api.conversations.messages.index", {
    //         conversation: currentConversation?.id,
    //     }),
    //     searchMode: "jumpToMatch",

    //     transformData: (messages) => messages.reverse(),
    //     initialParams: {
    //         limit: 20,
    //     },
    // });

    return (
        <BidirectionalInfiniteScroll />
        // <BidirectionalInfiniteScroll
        //     loadMoreTop={async () => loadOlder()}
        //     loadMoreBottom={async () => loadNewer()}
        //     hasMoreTop={hasMoreOlder}
        //     hasMoreBottom={hasMoreNewer}
        //     initialPosition="bottom"
        //     loadingComponent={<div className="p-4 text-center">Loading messages...</div>}
        // >
        //     {messages.map((message) => (
        //         <li key={message.id}>
        //             <Message message={message} />
        //         </li>
        //     ))}
        // </BidirectionalInfiniteScroll>
    );
}
ShowConservation.layout = (page: React.ReactNode) => <ConversationsLayout children={page} title="Conversation" />;
