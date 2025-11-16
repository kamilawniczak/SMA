import waitForCsrfToken from "@/store/Utils";
import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";

export type MessageDirection = "older" | "newer";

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
    endpoints: (builder) => ({}),
});

export const {} = messageApi;
