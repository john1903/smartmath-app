import { GetReportEndPoint } from "../../config/endPoints";
import i18n from "../../i18n/i18n";
import { ReportResponse } from "../../models/Report";
import { ApiBuilder } from "../api";
import { setLoading } from "../../store/loading";
import { setAllReports } from "../../store/reports";
import { showErrorToast } from "../../utils/toast";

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
        if (e?.meta?.response?.status === 400) {
          showErrorToast(i18n.t("requestMessages.invalid_request_parameters"));
        } else if (e?.meta?.response?.status === 401) {
          showErrorToast(i18n.t("requestMessages.unauthorized"));
        } else {
          showErrorToast(e?.error?.data?.message || e?.error?.error);
        }
      } finally {
        dispatch(setLoading(false));
      }
    },
  });
