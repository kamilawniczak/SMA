import axios from "axios";

const inflight = new Set<string>();
const runOnce = (key: string, fn: () => Promise<any>) => {
    if (inflight.has(key)) return Promise.resolve();
    inflight.add(key);
    return fn()
        .catch(() => {})
        .finally(() => inflight.delete(key));
};

async function apiPost(url: string, body?: any) {
    return axios.post(url, body ?? {}, {
        headers: {
            Accept: "application/json",
            "X-Requested-With": "XMLHttpRequest",
        },
        withCredentials: true,
    });
}

export function markDelivered(conversationId: number, messageId: number) {
    return axios.patch(route("api.v1.write.messages.delivered", { conversation: conversationId, message: messageId }));
}

export function markConversationAsRead(conversationId: number, lastReadMessageId: number) {
    const key = `bulk-read-${conversationId}`;
    return runOnce(key, () =>
        apiPost(route("api.v1.write.conversations.read", { conversation: conversationId }), {
            last_read_message_id: lastReadMessageId,
        }),
    );
}
