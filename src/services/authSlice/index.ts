import {
  confirmSignUp as cognitoConfirmSignUp,
  resendSignUpCode as cognitoResendSignUpCode,
  signIn as cognitoSignIn,
  signUp as cognitoSignUp,
} from "aws-amplify/auth";

import { uploadsEndPoint } from "../../config/endPoints";
import {
  ConfirmSignUpPayload,
  ConfirmSignUpResponse,
  LoginPayload,
  RegisterUserPayload,
  RegisterUserResponse,
  ResendSignUpCodePayload,
  UpdateUserPayload,
  UpdateUserResponse,
} from "../../models/Auth";
import { UploadFilePayload, UploadFileResponse } from "../../models/File";

import { setUser } from "../../store/auth";
import { setLoading } from "../../store/loading";
import { showErrorToast, showSuccessToast } from "../../utils/toast";
import { api } from "../api";

import i18n from "i18next";

export const AuthApi = api.injectEndpoints({
  endpoints: (builder) => ({
    registerUser: builder.mutation<RegisterUserResponse, RegisterUserPayload>({
      queryFn: async ({ data }) => {
        try {
          const result = await cognitoSignUp({
            username: data.email,
            password: data.password,
            options: {
              userAttributes: {
                email: data.email,
                given_name: data.firstName,
                family_name: data.lastName,
              },
            },
          });

          return {
            data: {
              userId: result.userId,
              isSignUpComplete: result.isSignUpComplete,
            },
          };
        } catch (err: any) {
          return {
            error: {
              status: "CUSTOM_ERROR" as const,
              data: err,
              error: err?.name ?? "SignUpError",
            },
          };
        }
      },
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;

          const { navigation, data } = args;

          dispatch(setLoading(false));
          showSuccessToast(
            i18n.t("congratulations"),
            i18n.t("requestMessages.user_created_successfully")
          );

          navigation.navigate("ConfirmSignUp", { email: data.email });
        } catch (e: any) {
          dispatch(setLoading(false));

          const code = e?.error?.error;
          if (code === "UsernameExistsException") {
            showErrorToast(
              i18n.t("sorry"),
              i18n.t("requestMessages.email_already_use")
            );
          } else if (
            code === "InvalidPasswordException" ||
            code === "InvalidParameterException"
          ) {
            showErrorToast(
              i18n.t("sorry"),
              i18n.t("requestMessages.invalid_request_data")
            );
          } else {
            showErrorToast(
              i18n.t("sorry"),
              i18n.t("requestMessages.something_went_wrong")
            );
          }
        }
      },
    }),

    confirmSignUp: builder.mutation<ConfirmSignUpResponse, ConfirmSignUpPayload>(
      {
        queryFn: async ({ data }) => {
          try {
            const result = await cognitoConfirmSignUp({
              username: data.email,
              confirmationCode: data.confirmationCode,
            });

            return { data: { isSignUpComplete: result.isSignUpComplete } };
          } catch (err: any) {
            return {
              error: {
                status: "CUSTOM_ERROR" as const,
                data: err,
                error: err?.name ?? "ConfirmSignUpError",
              },
            };
          }
        },
        async onQueryStarted(args, { dispatch, queryFulfilled }) {
          try {
            await queryFulfilled;

            const { navigation } = args;

            dispatch(setLoading(false));
            showSuccessToast(
              i18n.t("congratulations"),
              i18n.t("requestMessages.account_confirmed_successfully")
            );

            navigation.navigate("SignIn");
          } catch (e: any) {
            dispatch(setLoading(false));

            const code = e?.error?.error;
            if (code === "CodeMismatchException" || code === "ExpiredCodeException") {
              showErrorToast(
                i18n.t("sorry"),
                i18n.t("requestMessages.invalid_confirmation_code")
              );
            } else {
              showErrorToast(
                i18n.t("sorry"),
                i18n.t("requestMessages.something_went_wrong")
              );
            }
          }
        },
      }
    ),

    resendSignUpCode: builder.mutation<void, ResendSignUpCodePayload>({
      queryFn: async ({ email }) => {
        try {
          await cognitoResendSignUpCode({ username: email });
          return { data: undefined };
        } catch (err: any) {
          return {
            error: {
              status: "CUSTOM_ERROR" as const,
              data: err,
              error: err?.name ?? "ResendSignUpCodeError",
            },
          };
        }
      },
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;
          showSuccessToast(
            i18n.t("congratulations"),
            i18n.t("requestMessages.code_resent_successfully")
          );
        } catch (e: any) {
          showErrorToast(
            i18n.t("sorry"),
            i18n.t("requestMessages.something_went_wrong")
          );
        } finally {
          dispatch(setLoading(false));
        }
      },
    }),

    loginUser: builder.mutation<void, LoginPayload>({
      queryFn: async ({ data }) => {
        try {
          const { isSignedIn, nextStep } = await cognitoSignIn({
            username: data.username,
            password: data.password,
          });

          if (!isSignedIn) {
            return {
              error: {
                status: "CUSTOM_ERROR" as const,
                data: nextStep,
                error: nextStep.signInStep,
              },
            };
          }

          // Amplify dispatches a Hub "signedIn" event here, which is what
          // RootNavigator listens to — no token to hand back to Redux.
          return { data: undefined };
        } catch (err: any) {
          return {
            error: {
              status: "CUSTOM_ERROR" as const,
              data: err,
              error: err?.name ?? "SignInError",
            },
          };
        }
      },
      async onQueryStarted(_args, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;

          dispatch(setLoading(false));
          showSuccessToast(
            i18n.t("congratulations"),
            i18n.t("requestMessages.user_authenticated_successfully")
          );
        } catch (e: any) {
          dispatch(setLoading(false));

          const code = e?.error?.error;
          if (code === "NotAuthorizedException") {
            showErrorToast(
              i18n.t("sorry"),
              i18n.t("requestMessages.invalid_credentials")
            );
          } else if (code === "UserNotConfirmedException") {
            showErrorToast(
              i18n.t("sorry"),
              i18n.t("requestMessages.user_not_confirmed")
            );
          } else {
            showErrorToast(
              i18n.t("sorry"),
              i18n.t("requestMessages.something_went_wrong")
            );
          }
        }
      },
    }),

    updateUser: builder.mutation<UpdateUserResponse, UpdateUserPayload>({
      query: ({ data }) => {
        return {
          url: "/users/me",
          method: "PATCH",
          body: data,
          // RFC 7396 JSON Merge Patch — our prepareHeaders only defaults
          // Content-Type when the request doesn't already set one.
          headers: { "Content-Type": "application/merge-patch+json" },
        };
      },

      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;

          dispatch(setUser(data));
          showSuccessToast(
            i18n.t("congratulations"),
            i18n.t("requestMessages.user_update_successfully")
          );
        } catch (err: any) {
          console.log("Update user error ::::::::::: ", err);
          showErrorToast(i18n.t("sorry"), "Something went wrong!");
        } finally {
          dispatch(setLoading(false));
        }
      },
    }),
    updateFile: builder.mutation<UploadFileResponse, UploadFilePayload>({
      query: ({ data }) => {
        return {
          url: uploadsEndPoint,
          method: "post",
          body: data,
          formData: true,
        };
      },
      transformResponse: (result: UploadFileResponse) => result,
      async onQueryStarted(args, { dispatch, queryFulfilled, getState }) {
        try {
          const { data } = await queryFulfilled;

          console.log(
            "user update file response :::::::::::: ",
            JSON.stringify(data)
          );
        } catch (e: any) {
          console.log(
            "update user file response error :::::::::::: ",
            JSON.stringify(e)
          );
          dispatch(setLoading(false));

          showErrorToast(
            i18n.t("sorry"),
            e?.error?.data?.message || e?.error?.error
          );
        }
      },
    }),

    deleteFile: builder.mutation({
      query: ({ id }: any) => {
        return {
          url: `${uploadsEndPoint}/${id}`,
          method: "delete",
        };
      },
      transformResponse: (result) => result,
      //   invalidatesTags: ['readUser'],
      async onQueryStarted(args, { dispatch, queryFulfilled, getState }) {
        try {
          const { data } = await queryFulfilled;
          const { navigation } = args;

          dispatch(setLoading(false));
          showSuccessToast(
            i18n.t("congratulations"),
            i18n.t("requestMessages.file_deleted_successfully")
          );
        } catch (e: any) {
          console.log(
            "delete file response error :::::::::::: ",
            JSON.stringify(e)
          );
          dispatch(setLoading(false));

          showErrorToast(
            i18n.t("sorry"),
            e?.error?.data?.message || e?.error?.error
          );
          // showErrorToast("Something went wrong");
        }
      },
    }),
  }),
  overrideExisting: true,
});

export const {
  useRegisterUserMutation,
  useConfirmSignUpMutation,
  useResendSignUpCodeMutation,
  useLoginUserMutation,
  useUpdateUserMutation,
  useUpdateFileMutation,
  useDeleteFileMutation,
} = AuthApi;
