import { GetReportEndPoint } from "../../config/endPoints";
import i18n from "../../i18n/i18n";
import {
  GenerateReportPayload,
  GenerateReportResponse,
} from "../../models/Report";
import { ApiBuilder } from "../api";
import { setLoading } from "../../store/loading";
import { showErrorToast } from "../../utils/toast";

export default (build: ApiBuilder) =>
  build.mutation<GenerateReportResponse, { data: GenerateReportPayload }>({
    query: (payload) => ({
      url: GetReportEndPoint,
      method: "POST",
      body: payload?.data,
    }),

    invalidatesTags: [{ type: "reports", id: 1 }],

    async onQueryStarted(arg: any, { dispatch, queryFulfilled }: any) {
      try {
        const res = await queryFulfilled;
        console.log(" generate reports res :::::::>>>>", res);
      } catch (err) {
        console.log("generate report error", err);
        showErrorToast(
          i18n.t("sorry"),
          i18n.t("requestMessages.something_went_wrong")
        );
      } finally {
        dispatch(setLoading(false));
      }
    },
  });
