import AuthenticatedLayout from "@/Layouts/AuthenticatedLayout";
import ChatArea from "./Home/partials/ChatArea";

const messages = [
    {
        id: 1,
        content: "Hey there! How's it going?",
        sender: "Ashtyn Bashirian",
        timestamp: "10:30 AM",
        status: "read",
        isOwn: false,
    },
    {
        id: 2,
        content: "Hi! I'm doing well, thanks for asking. How about you?",
        sender: "You",
        timestamp: "10:32 AM",
        status: "read",
        isOwn: true,
    },
    {
        id: 3,
        content:
            "I'm great! Just working on some new features for our chat app.",
        sender: "Ashtyn Bashirian",
        timestamp: "10:33 AM",
        status: "read",
        isOwn: false,
    },
    {
        id: 4,
        content:
            "That sounds exciting! Can't wait to see what you come up with.",
        sender: "You",
        timestamp: "10:35 AM",
        status: "delivered",
        isOwn: true,
    },
    {
        id: 5,
        content:
            "Thanks! Here are some screenshots of what I've been working on.",
        sender: "Ashtyn Bashirian",
        timestamp: "10:36 AM",
        status: "sent",
        isOwn: false,
        images: [
            "/placeholder.svg?height=200&width=300",
            "/placeholder.svg?height=200&width=300",
        ],
    },
    {
        id: 6,
        content:
            "I'm great! Just working on some new features for our chat app.",
        sender: "Ashtyn Bashirian",
        timestamp: "10:33 AM",
        status: "read",
        isOwn: false,
    },
    {
        id: 47,
        content:
            "That sounds exciting! Can't wait to see what you come up with.",
        sender: "You",
        timestamp: "10:35 AM",
        status: "delivered",
        isOwn: true,
    },
    {
        id: 57,
        content:
            "Thanks! Here are some screenshots of what I've been working on.",
        sender: "Ashtyn Bashirian",
        timestamp: "10:36 AM",
        status: "sent",
        isOwn: false,
        images: [
            "/placeholder.svg?height=200&width=300",
            "/placeholder.svg?height=200&width=300",
        ],
    },
    {
        id: 35,
        content:
            "I'm great! Just working on some new features for our chat app.",
        sender: "Ashtyn Bashirian",
        timestamp: "10:33 AM",
        status: "read",
        isOwn: false,
    },
    {
        id: 45,
        content:
            "That sounds exciting! Can't wait to see what you come up with.",
        sender: "You",
        timestamp: "10:35 AM",
        status: "delivered",
        isOwn: true,
    },
    {
        id: 512,
        content:
            "Thanks! Here are some screenshots of what I've been working on.",
        sender: "Ashtyn Bashirian",
        timestamp: "10:36 AM",
        status: "sent",
        isOwn: false,
    },
    {
        id: 35646,
        content:
            "I'm great! Just working on some new features for our chat app.",
        sender: "Ashtyn Bashirian",
        timestamp: "10:33 AM",
        status: "read",
        isOwn: false,
    },
    {
        id: 454563,
        content:
            "I'm great! Just working on some new features for our chat app.",
        sender: "Ashtyn Bashirian",
        timestamp: "10:33 AM",
        status: "read",
        isOwn: false,
    },
    {
        id: 89783,
        content:
            "I'm great! Just working on some new features for our chat app.",
        sender: "Ashtyn Bashirian",
        timestamp: "10:33 AM",
        status: "read",
        isOwn: false,
    },
];

export default function Dashboard() {
    return <ChatArea messages={messages} />;
}

Dashboard.layout = (page: React.ReactNode) => (
    <AuthenticatedLayout children={page} title="Home" />
);
