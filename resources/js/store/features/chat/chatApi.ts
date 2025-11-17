import waitForCsrfToken from "@/store/Utils";
import { ApiInfiniteScrollResponse, ApiResponse, Conversation, ConversationParticipant } from "@/types/model";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const chatApi = createApi({
    reducerPath: "chatApi",
    tagTypes: ["Conversations", "Participants", "ConversationIDs", "Messages"],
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
        getAllConversationIds: builder.query({
            query: () => ({
                url: route("api.v1.read.conversations.ids"),
                method: "GET",
            }),

            transformResponse: (response: ApiResponse<number[]>) => {
                return response.data;
            },
            providesTags: ["ConversationIDs"],
        }),
        getConversations: builder.infiniteQuery({
            infiniteQueryOptions: {
                initialPageParam: 1,
                getNextPageParam: (lastPage, allPages, lastPageParam, allPageParams) => lastPageParam + 1,
                getPreviousPageParam: (firstPage, allPages, firstPageParam, allPageParams) => {
                    return firstPageParam > 0 ? firstPageParam - 1 : undefined;
                },
            },
            query: (page) => {
                return {
                    url: route("api.v1.read.conversations"),
                    method: "GET",
                    params: {
                        "page[number]": page.pageParam,
                        "page[size]": page.queryArg.size,
                        "filter[name]": page.queryArg.name || "",
                    },
                };
            },
            transformResponse: (response: ApiResponse<Conversation[]>) => {
                return response.data;
            },
            providesTags: ["Conversations"],
        }),

        getConversationParticipants: builder.query({
            query: ({ conversationId }) => ({
                url: route("api.v1.read.conversations.participants", {
                    conversation: conversationId,
                }),
                method: "GET",
            }),
            transformResponse: (response: ApiResponse<ApiInfiniteScrollResponse<ConversationParticipant[]>>) => {
                return response.data;
            },
            providesTags: (result, error, { conversationId }) => [{ type: "Participants", id: conversationId }],
        }),

        getPossibleParticipants: builder.infiniteQuery({
            infiniteQueryOptions: {
                initialPageParam: 1,
                getNextPageParam: (lastPage, allPages, lastPageParam, allPageParams) => lastPageParam + 1,
                getPreviousPageParam: (firstPage, allPages, firstPageParam, allPageParams) => {
                    return firstPageParam > 0 ? firstPageParam - 1 : undefined;
                },
            },
            query: (page) => ({
                url: route("api.v1.read.conversations.possible-participants", {
                    conversation: page.queryArg.conversationId,
                }),
                method: "GET",
                params: {
                    "page[number]": page.pageParam,
                    "page[size]": page.queryArg.perPage,
                    "filter[search]": page.queryArg.search,
                },
            }),
            transformResponse: (response: ApiResponse<ApiInfiniteScrollResponse<ConversationParticipant[]>>) => {
                return response.data;
            },
            providesTags: ["Conversations"],
        }),

        deleteConversation: builder.mutation<ApiResponse<null>, number>({
            query: (conversationId) => ({
                url: route("api.v1.write.conversations.destroy", { conversation: conversationId }),
                method: "DELETE",
            }),
            invalidatesTags: ["Conversations", "ConversationIDs"],
        }),

        updateConversation: builder.mutation<ApiResponse<Conversation>, { id: number; data: FormData }>({
            query: ({ id, data }) => ({
                url: route("api.v1.write.conversations.update", { conversation: id }),
                method: "POST",
                body: data,
            }),
        }),

        addParticipant: builder.mutation<
            ApiResponse<ConversationParticipant>,
            { conversationId: number; userId: number }
        >({
            query: ({ conversationId, userId }) => ({
                url: route("api.v1.write.conversations.participants.store", { conversation: conversationId }),
                method: "POST",
                body: { user_id: userId },
            }),
            invalidatesTags: (result, error, { conversationId }) => [
                "Conversations",
                { type: "Participants", id: conversationId },
            ],
        }),

        markConversationAsRead: builder.mutation<
            ApiResponse<any>,
            { conversationId: number; lastReadMessageId: number }
        >({
            query: ({ conversationId, lastReadMessageId }) => ({
                url: route("api.v1.write.conversations.read", { conversation: conversationId }),
                method: "POST",
                body: { last_read_message_id: lastReadMessageId },
            }),
        }),
    }),
});

export const {
    useGetAllConversationIdsQuery,
    useGetConversationsInfiniteQuery,
    useGetConversationParticipantsQuery,
    useGetPossibleParticipantsInfiniteQuery,
    useDeleteConversationMutation,
    useUpdateConversationMutation,
    useAddParticipantMutation,
    useMarkConversationAsReadMutation,
} = chatApi;
