import waitForCsrfToken from "@/store/Utils";
import { ApiResponse, Message } from "@/types/model";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const messageApi = createApi({
    reducerPath: "messageApi",
    tagTypes: ["Messages"],
    baseQuery: fetchBaseQuery({
        baseUrl: "/api/v1/",
        prepareHeaders: async (headers, { getState }) => {
            const csrfToken = await waitForCsrfToken(getState);
            if (csrfToken) {
                headers.set("X-CSRF-TOKEN", csrfToken);
            }
            return headers;
        },
    }),
    endpoints: (builder) => ({
        sendMessage: builder.mutation<ApiResponse<Message>, { conversationId: number; data: FormData }>({
            query: ({ conversationId, data }) => ({
                url: route("api.v1.write.conversations.messages.store", { conversation: conversationId }),
                method: "POST",
                body: data,
            }),
        }),

        updateMessage: builder.mutation<
            ApiResponse<Message>,
            { conversationId: number; messageId: number; data: { content: string } }
        >({
            query: ({ conversationId, messageId, data }) => ({
                url: route("api.v1.write.conversations.messages.update", {
                    conversation: conversationId,
                    message: messageId,
                }),
                method: "PATCH",
                body: data,
            }),
        }),

        deleteMessage: builder.mutation<ApiResponse<null>, { conversationId: number; messageId: number }>({
            query: ({ conversationId, messageId }) => ({
                url: route("api.v1.write.conversations.messages.destroy", {
                    conversation: conversationId,
                    message: messageId,
                }),
                method: "DELETE",
            }),
        }),
    }),
});

export const { useSendMessageMutation, useUpdateMessageMutation, useDeleteMessageMutation } = messageApi;
