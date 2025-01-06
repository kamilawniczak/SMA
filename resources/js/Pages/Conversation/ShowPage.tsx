import { BidirectionalInfiniteScroll } from "@/Components/BidirectionalInfiniteScroll";
import Spinner from "@/Components/Spinner";
import { useChat } from "@/Context/ChatContext";
import ConversationsLayout from "@/Layouts/ConversationsLayout";
import Message from "./partials/Message";

export default function ShowConservation() {
    const { messages } = useChat();

    const {
        data,
        reset,
        hasMoreNewer,
        hasMoreOlder,
        loadNewer,
        loadOlder,
        isLoading,
        isInitialLoad,
        emptyStateMessage,
    } = messages;

    return (
        <BidirectionalInfiniteScroll
            isInitialLoad={isInitialLoad}
            emptyStateMessage={emptyStateMessage}
            loadMoreTop={async () => loadOlder()}
            loadMoreBottom={async () => loadNewer()}
            hasMoreTop={hasMoreOlder}
            hasMoreBottom={hasMoreNewer}
            loadingComponent={<Spinner />}
            initialPosition="bottom"
        >
            {data.map((message) => (
                <Message message={message} key={message.id} />
            ))}
        </BidirectionalInfiniteScroll>
    );
}
ShowConservation.layout = (page: React.ReactNode) => <ConversationsLayout children={page} title="Conversation" />;
