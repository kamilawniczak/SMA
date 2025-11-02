import waitForCsrfToken from "@/store/Utils";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const chatApi = createApi({
    reducerPath: "chatApi",
    tagTypes: ["Conversations"],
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
                    url: route("api.conversations.index"),
                    method: "GET",
                    params: {
                        "page[number]": page.pageParam,
                        "page[size]": page.queryArg.size,
                    },
                };
            },
            providesTags: ["Conversations"],
        }),
    }),
});

export const { useGetConversationsInfiniteQuery } = chatApi;
