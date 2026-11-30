import { GetCategoriesEndPoint } from "../../config/endPoints";
import { GetCategoriesResponse } from "../../models/Categories";
import { setAllCategories } from "../../store/categories";

import { setLoading } from "../../store/loading";

import { api } from "../api";

export const CategoriesApi = api.injectEndpoints({
  endpoints: (builder) => ({
    // limit=100 is the API's max page size. Categories are a small, fixed
    // taxonomy, so a single page is expected to cover all of them.
    getCategories: builder.query<GetCategoriesResponse, void>({
      query: () => ({
        url: `${GetCategoriesEndPoint}?limit=100`,
        method: "get",
      }),

      async onQueryStarted(arg, { dispatch, getState, queryFulfilled }: any) {
        try {
          const res = await queryFulfilled;

          dispatch(setAllCategories(res?.data?.items ?? []));

          setTimeout(() => {
            dispatch(setLoading(false));
          }, 1500);
        } catch (e: any) {
          console.log("get categories error", e);
          dispatch(setLoading(false));
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const { useLazyGetCategoriesQuery } = CategoriesApi;
