import {
  ExerciseEndPoint,
  SingleExerciseEndPoint,
  userExerciseStatusEndPoint,
} from "../../config/endPoints";
import {
  SubmitExerciseAnswerPayload,
  SubmitExerciseAnswerResponse,
} from "../../models/ExerciseAnswer";
import { ExerciseResponse } from "../../models/ExerciseDetail";
import { GetExercisesResponse } from "../../models/Exercises";
import { ExerciseStats } from "../../models/ExerciseStats";

import i18n from "../../i18n/i18n";
import type { RootState } from "../../store";
import { setLoading } from "../../store/loading";
import { setAllExercise } from "../../store/tasks";
import { showErrorToast, showSuccessToast } from "../../utils/toast";
import { api, formHeader } from "../api";

export const TasksApi = api.injectEndpoints({
  endpoints: (builder) => ({
    getAllExercise: builder.query<
      GetExercisesResponse,
      {
        cursor?: string;
        limit?: number;
        query?: string;
        feedbackStatus?: string;
        difficultyLevel?: string;
        exerciseType?: string;
        categoryId?: string;
      }
    >({
      query: ({
        cursor,
        limit = 20,
        query,
        feedbackStatus,
        difficultyLevel,
        exerciseType,
        categoryId,
      }) => {
        let params = `?limit=${limit}`;

        if (cursor) params += `&cursor=${encodeURIComponent(cursor)}`;
        if (query) params += `&query=${encodeURIComponent(query)}`;
        if (feedbackStatus && feedbackStatus !== "all")
          params += `&feedbackStatus=${feedbackStatus}`;
        if (difficultyLevel) params += `&difficultyLevel=${difficultyLevel}`;
        if (exerciseType) params += `&exerciseType=${exerciseType}`;
        if (categoryId)
          params += `&categoryId=${encodeURIComponent(categoryId)}`;

        return {
          url: `${ExerciseEndPoint}${params}`,
          method: "get",
        };
      },
      async onQueryStarted(arg, { dispatch, getState, queryFulfilled }) {
        try {
          const res = await queryFulfilled;
          const newData = res?.data?.items ?? [];
          const currentData =
            (getState() as RootState)?.tasks?.allExercise || [];

          if (arg.cursor) dispatch(setAllExercise([...currentData, ...newData]));
          else dispatch(setAllExercise(newData));

          dispatch(setLoading(false));
        } catch (error) {
          console.log("getAllExercise error", error);
          dispatch(setLoading(false));
        }
      },
    }),
    getExercise: builder.query<ExerciseResponse, { id: string }>({
      query: (payload) => {
        return {
          url: `${SingleExerciseEndPoint}/${payload?.id}`,
          method: "get",
        };
      },
      async onQueryStarted(arg, { dispatch, getState, queryFulfilled }) {
        try {
          const res = await queryFulfilled;

          console.log("exercise question :::::: ", JSON.stringify(res));
        } catch (error) {
          setTimeout(() => {
            dispatch(setLoading(false));
          }, 4000);
        }
      },
    }),

    submitExerciseAnswer: builder.mutation<
      SubmitExerciseAnswerResponse,
      { id: string; data: SubmitExerciseAnswerPayload }
    >({
      query: (payload) => {
        return {
          url: `${SingleExerciseEndPoint}/${payload?.id}/answer`,
          method: "put",
          body: payload?.data,
        };
      },
      transformResponse: (result: SubmitExerciseAnswerResponse) => result,
      invalidatesTags: [{ type: "submitAnswer", id: 1 }],
      async onQueryStarted(args, { dispatch, queryFulfilled, getState }) {
        try {
          const { data } = await queryFulfilled;

          dispatch(setLoading(false));
          // showSuccessToast("Submit answer successful!");
        } catch (e: any) {
          dispatch(setLoading(false));

          console.log("error submit answer ::: ", JSON.stringify(e));

          showErrorToast(
            i18n.t("sorry"),
            i18n.t("requestMessages.something_went_wrong")
          );
        }
      },
    }),

    getUserExerciseStatus: builder.query<
      ExerciseStats,
      { from?: string; to?: string }
    >({
      query: (payload) => {
        let params = "";
        if (payload.from) params += `${params ? "&" : "?"}from=${payload.from}`;
        if (payload.to) params += `${params ? "&" : "?"}to=${payload.to}`;

        return {
          url: `${userExerciseStatusEndPoint}${params}`,
          method: "get",
        };
      },

      providesTags: [{ type: "submitAnswer", id: 1 }],
      async onQueryStarted(arg, { dispatch, queryFulfilled }) {
        try {
          const res = await queryFulfilled;
          console.log("Exercise stats:", res.data);
          dispatch(setLoading(false));
        } catch (error) {
          console.log("Exercise stats error:", error);
          dispatch(setLoading(false));
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const {
  useLazyGetAllExerciseQuery,
  useLazyGetExerciseQuery,
  useSubmitExerciseAnswerMutation,
  useLazyGetUserExerciseStatusQuery,
} = TasksApi;
