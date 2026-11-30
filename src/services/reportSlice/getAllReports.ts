import { GetReportEndPoint } from "../../config/endPoints";
import { ReportResponse } from "../../models/Report";
import { ApiBuilder } from "../api";
import { setLoading } from "../../store/loading";
import { setAllReports } from "../../store/reports";

export default (build: ApiBuilder) =>
  build.query<ReportResponse, { cursor?: string; limit?: number } | void>({
    query: (params: { cursor?: string; limit?: number } = {}) => {
      const { cursor, limit = 20 } = params;
      let url = `${GetReportEndPoint}?limit=${limit}`;
      if (cursor) url += `&cursor=${encodeURIComponent(cursor)}`;

      return {
        url,
        method: "GET",
      };
    },

    providesTags: [{ type: "reports", id: 1 }],

    async onQueryStarted(
      arg: any,
      { dispatch, queryFulfilled, getState }: any
    ) {
      try {
        const res = await queryFulfilled;

        const newData = res?.data?.items || [];
        const currentData = getState()?.reports?.allReports || [];

        if (arg?.cursor) {
          dispatch(setAllReports([...currentData, ...newData]));
        } else {
          dispatch(setAllReports(newData));
        }
      } catch (e: any) {
        console.log(" reports fetch error", e);
      } finally {
        dispatch(setLoading(false));
      }
    },
  });
