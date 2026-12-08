import { GetReportEndPoint } from "../../config/endPoints";
import { ReportResponse } from "../../models/Report";
import { ApiBuilder } from "../api";
import { setLoading } from "../../store/loading";
import { setAllReports } from "../../store/reports";
import { buildQueryString, mergeCursorPage } from "../../utils/pagination";

export default (build: ApiBuilder) =>
  build.query<ReportResponse, { cursor?: string; limit?: number } | void>({
    query: (params: { cursor?: string; limit?: number } = {}) => {
      const { cursor, limit = 20 } = params;
      const url = `${GetReportEndPoint}${buildQueryString({ limit, cursor })}`;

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

        dispatch(setAllReports(mergeCursorPage(arg?.cursor, currentData, newData)));
      } catch (e: any) {
        console.log(" reports fetch error", e);
      } finally {
        dispatch(setLoading(false));
      }
    },
  });
