import {
  BaseQueryFn,
  EndpointBuilder,
  FetchArgs,
  createApi,
  fetchBaseQuery,
  FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { fetchAuthSession } from "aws-amplify/auth";
import { BASE_URL } from "../config";
import { logoutUser } from "../utils/logout";

// Base query
const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,

  // Also recognize RFC 7396 JSON Merge Patch as JSON so fetchBaseQuery
  // still JSON.stringify's the body (see updateUser's merge-patch+json query).
  isJsonContentType: (headers) =>
    /json/i.test(headers.get("content-type") ?? ""),

  prepareHeaders: async (headers: any, { getState, arg }: any) => {
    const lang = getState()?.lang?.language;
    headers.set("Accept-Language", lang);

    // Amplify auto-refreshes the access token here if it's near expiry, so
    // this is always a valid token — no manual refresh dance needed.
    const session = await fetchAuthSession();
    const token = session.tokens?.accessToken?.toString();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    headers.set("Accept", "application/json");

    // Don't force a JSON content type on FormData bodies — fetch needs to
    // generate its own multipart boundary header for those.
    const body = typeof arg === "object" ? arg?.body : undefined;
    if (!headers.has("Content-Type") && !(body instanceof FormData)) {
      headers.set("Content-Type", "application/json");
    }
    return headers;
  },
});

// Interceptor wrapper
const baseQueryWithInterceptor: BaseQueryFn<
  string | FetchArgs,
  unknown,
  FetchBaseQueryError
> = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);
  const { dispatch } = api;

  // A 401/410 here means Cognito genuinely rejected the (already fresh)
  // access token — e.g. the user was disabled or signed out elsewhere.
  if (
    result?.error &&
    (result.error.status === 401 || result.error.status === 410)
  ) {
    await logoutUser(dispatch);
  }

  return result;
};

export const formHeader = {
  "Content-Type": "multipart/form-data",
};

export const api = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithInterceptor,
  tagTypes: ["reports", "submitAnswer"],
  endpoints: (builder) => ({}),
});

export type ApiBuilder = EndpointBuilder<
  typeof baseQueryWithInterceptor,
  "reports" | "submitAnswer",
  "api"
>;
