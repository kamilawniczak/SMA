import ConversationsLayout from "@/Layouts/ConversationsLayout";
import BidirectionalInfiniteScroll from "./partials/BidirectionalInfiniteScroll";

export default function ShowConservation() {
    return <BidirectionalInfiniteScroll />;
}
ShowConservation.layout = (page: React.ReactNode) => <ConversationsLayout children={page} title="Conversation" />;
