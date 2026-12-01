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

// Amplify resolves this from cached storage (only hitting the network when
// the access token is near expiry), but a burst of requests fired in the
// same tick (e.g. a screen's several onFocus queries) would otherwise each
// kick off their own independent call. Share one in-flight promise across
// that burst instead.
let authSessionPromise: ReturnType<typeof fetchAuthSession> | null = null;
const getAuthSession = () => {
  if (!authSessionPromise) {
    authSessionPromise = fetchAuthSession().finally(() => {
      authSessionPromise = null;
    });
  }
  return authSessionPromise;
};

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
    // this is always a valid token — no manual refresh dance needed. If the
    // session is genuinely gone (revoked refresh token, signed out
    // elsewhere), this throws instead of resolving — fall through without
    // an Authorization header so the backend's own 401 drives the existing
    // auto-logout path in baseQueryWithInterceptor below, instead of every
    // subsequent call failing with an unrelated, unhandled rejection.
    try {
      const session = await getAuthSession();
      const token = session.tokens?.accessToken?.toString();
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    } catch (err) {
      console.log("fetchAuthSession error", err);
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
