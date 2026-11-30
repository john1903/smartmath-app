import { GetTokenUsageEndPoint } from "../../config/endPoints";
import { GetPromptsResponse } from "../../models/Prompts";

import { setLoading } from "../../store/loading";

import { api } from "../api";

export const PromptsApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getPrompts: builder.query<GetPromptsResponse, void>({
      query: () => {
        return {
          url: GetTokenUsageEndPoint,
          method: "get",
        };
      },
      providesTags: [{ type: "reports", id: 1 }],
      async onQueryStarted(arg, { dispatch, getState, queryFulfilled }: any) {
        try {
          const res = await queryFulfilled;

          setTimeout(() => {
            dispatch(setLoading(false));
          }, 1500);
        } catch (e: any) {
          console.log("get prompts error", e);
          dispatch(setLoading(false));
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const { useLazyGetPromptsQuery } = PromptsApi;
