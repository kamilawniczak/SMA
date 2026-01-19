import waitForCsrfToken from "@/store/Utils";
import { ApiInfiniteScrollResponse, ApiResponse, UserResource } from "@/types/model";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export const userApi = createApi({
    reducerPath: "userApi",
    tagTypes: ["Users"],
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
        getUsers: builder.infiniteQuery({
            infiniteQueryOptions: {
                initialPageParam: 1,
                getNextPageParam: (lastPage, allPages, lastPageParam, allPageParams) => lastPageParam + 1,
                getPreviousPageParam: (firstPage, allPages, firstPageParam, allPageParams) => {
                    return firstPageParam > 0 ? firstPageParam - 1 : undefined;
                },
            },
            query: (page) => ({
                url: route("api.v1.read.users"),
                method: "GET",
                params: {
                    "page[number]": page.pageParam,
                    "page[size]": page.queryArg.perPage,
                    "filter[search]": page.queryArg.search,
                },
            }),
            transformResponse: (response: ApiResponse<ApiInfiniteScrollResponse<UserResource>>) => response.data,
            providesTags: ["Users"],
        }),
    }),
});

export const { useGetUsersInfiniteQuery } = userApi;
