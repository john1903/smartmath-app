import {
  confirmSignUp as cognitoConfirmSignUp,
  getCurrentUser,
  resendSignUpCode as cognitoResendSignUpCode,
  signIn as cognitoSignIn,
  signUp as cognitoSignUp,
  updatePassword as cognitoUpdatePassword,
} from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";

import { uploadsEndPoint } from "../../config/endPoints";
import {
  ChangePasswordPayload,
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

// Cognito rejections aren't serializable Error instances by default, which
// trips RTK's dev-only serializableCheck — normalize to a plain object.
const cognitoError = (err: any, fallbackName: string) => ({
  error: {
    status: "CUSTOM_ERROR" as const,
    data: { message: err?.message },
    error: err?.name ?? fallbackName,
  },
});

// Shared Cognito error-code → message mapping, used by every mutation's
// onQueryStarted catch block below so fixing a message doesn't require
// hand-editing several near-identical if/else chains in sync.
const COGNITO_ERROR_MESSAGE_KEYS: Record<string, string> = {
  UsernameExistsException: "requestMessages.email_already_use",
  InvalidPasswordException: "requestMessages.invalid_request_data",
  InvalidParameterException: "requestMessages.invalid_request_data",
  CodeMismatchException: "requestMessages.invalid_confirmation_code",
  ExpiredCodeException: "requestMessages.invalid_confirmation_code",
  NotAuthorizedException: "requestMessages.invalid_credentials",
};

const showCognitoErrorToast = (code: string | undefined): void => {
  const key =
    (code && COGNITO_ERROR_MESSAGE_KEYS[code]) ||
    "requestMessages.something_went_wrong";
  showErrorToast(i18n.t("sorry"), i18n.t(key));
};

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
          if (err?.name === "UsernameExistsException") {
            // The email already has a Cognito user. If they abandoned the
            // confirmation step last time (e.g. backed out of that screen),
            // the account is still unconfirmed — resend the code and let
            // them continue instead of hitting a dead end. If the account
            // is already confirmed, this throws and we fall through to the
            // normal "email already in use" error below.
            try {
              await cognitoResendSignUpCode({ username: data.email });
              return { data: { isSignUpComplete: false } };
            } catch (resendErr: any) {
              // A transient failure here (rate limiting, network) has
              // nothing to do with the email being taken — surface it as
              // its own error instead of the misleading "email already in
              // use". Any other resend failure means the account really is
              // already confirmed, so fall through to that error below.
              if (
                resendErr?.name === "LimitExceededException" ||
                resendErr?.name === "TooManyRequestsException" ||
                resendErr?.name === "NetworkError"
              ) {
                return cognitoError(resendErr, "ResendSignUpCodeError");
              }
            }
          }

          return cognitoError(err, "SignUpError");
        }
      },
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          const { data: result } = await queryFulfilled;

          const { navigation, data } = args;

          dispatch(setLoading(false));

          if (result.isSignUpComplete) {
            // The pool confirmed the account without needing a code (e.g.
            // an auto-confirm pre-signup trigger) — there's no code screen
            // to send them to.
            showSuccessToast(
              i18n.t("congratulations"),
              i18n.t("requestMessages.user_created_successfully")
            );
            navigation.navigate("SignIn");
          } else {
            navigation.navigate("ConfirmSignUp", { email: data.email });
          }
        } catch (e: any) {
          dispatch(setLoading(false));

          showCognitoErrorToast(e?.error?.error);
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
            return cognitoError(err, "ConfirmSignUpError");
          }
        },
        async onQueryStarted(args, { dispatch, queryFulfilled }) {
          try {
            await queryFulfilled;

            const { navigation } = args;

            dispatch(setLoading(false));
            showSuccessToast(
              i18n.t("congratulations"),
              i18n.t("requestMessages.user_created_successfully")
            );

            navigation.navigate("SignIn");
          } catch (e: any) {
            dispatch(setLoading(false));

            showCognitoErrorToast(e?.error?.error);
          }
        },
      }
    ),

    resendSignUpCode: builder.mutation<null, ResendSignUpCodePayload>({
      queryFn: async ({ email }) => {
        try {
          await cognitoResendSignUpCode({ username: email });
          return { data: null };
        } catch (err: any) {
          return cognitoError(err, "ResendSignUpCodeError");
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
          showCognitoErrorToast(e?.error?.error);
        } finally {
          dispatch(setLoading(false));
        }
      },
    }),

    loginUser: builder.mutation<null, LoginPayload>({
      queryFn: async ({ data }) => {
        try {
          const { isSignedIn, nextStep } = await cognitoSignIn({
            username: data.username,
            password: data.password,
          });

          if (!isSignedIn) {
            // Amplify v6 reports an unconfirmed account this way instead of
            // throwing UserNotConfirmedException.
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
          return { data: null };
        } catch (err: any) {
          // Amplify throws this before ever checking the password, so it
          // must not be treated as a free success — only resync state (and
          // skip the credential check) when the already-active session
          // really is for the account they just tried to sign in as.
          // Otherwise this would let someone "sign in" with a wrong
          // password just because a different account was still active.
          if (err?.name === "UserAlreadyAuthenticatedException") {
            try {
              const currentUser = await getCurrentUser();
              if (
                currentUser.username.toLowerCase() ===
                data.username.toLowerCase()
              ) {
                Hub.dispatch("auth", { event: "signedIn" });
                return { data: null };
              }
            } catch (currentUserErr: any) {
              return cognitoError(currentUserErr, "SignInError");
            }

            return cognitoError(err, "SignInError");
          }

          return cognitoError(err, "SignInError");
        }
      },
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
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
          if (code === "UserNotConfirmedException" || code === "CONFIRM_SIGN_UP") {
            showErrorToast(
              i18n.t("sorry"),
              i18n.t("requestMessages.user_not_confirmed")
            );
            args.navigation?.navigate("ConfirmSignUp", {
              email: args.data.username,
            });
          } else {
            showCognitoErrorToast(code);
          }
        }
      },
    }),

    changePassword: builder.mutation<null, ChangePasswordPayload>({
      queryFn: async ({ data }) => {
        try {
          // Password change goes straight through Cognito, not /users/me —
          // email/password are managed by the User pool, not the API.
          await cognitoUpdatePassword({
            oldPassword: data.currentPassword,
            newPassword: data.newPassword,
          });
          return { data: null };
        } catch (err: any) {
          return cognitoError(err, "ChangePasswordError");
        }
      },
      async onQueryStarted(args, { dispatch, queryFulfilled }) {
        try {
          await queryFulfilled;

          dispatch(setLoading(false));
          showSuccessToast(
            i18n.t("congratulations"),
            i18n.t("requestMessages.user_update_successfully")
          );

          args.navigation?.goBack();
        } catch (e: any) {
          dispatch(setLoading(false));

          showCognitoErrorToast(e?.error?.error);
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
  useChangePasswordMutation,
  useUpdateUserMutation,
  useUpdateFileMutation,
  useDeleteFileMutation,
} = AuthApi;
