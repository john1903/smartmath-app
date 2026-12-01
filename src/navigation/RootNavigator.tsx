import React, { FC, useEffect, useState } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { Platform, View } from "react-native";
import { fetchAuthSession } from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";
import { useDispatch, useSelector } from "react-redux";

import AuthStack from "./AuthStack";
import MainTabs from "./MainTabs";
import COLORS from "../theme/colors";
import { setSignedIn } from "../store/auth";

// Define Root Stack param types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// Cognito error names that mean the session is genuinely gone (revoked/
// expired refresh token, deleted user) — anything else (a plain network
// failure, or some other wrapped/unrecognized error) only means we
// couldn't *verify* the session, not that it's actually invalid. Defaulting
// to "stay signed in" for the unrecognized case is the safer failure mode:
// matching against a single known-transient name (the previous approach)
// means any error this doesn't specifically recognize forces a false
// sign-out instead of the other way around.
const SESSION_INVALID_ERROR_NAMES = new Set([
  "NotAuthorizedException",
  "UserNotFoundException",
]);

const RootNavigator: FC = () => {
  const dispatch = useDispatch();
  // Persisted via redux-persist, so this survives a cold start and lets us
  // tell a "genuinely signed out" error apart from "couldn't reach Cognito".
  const persistedIsSignedIn = useSelector(
    (state: any) => !!state?.auth?.isSignedIn
  );

  const [checkingSession, setCheckingSession] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(persistedIsSignedIn);

  const updateSignedIn = (value: boolean) => {
    setIsSignedIn(value);
    dispatch(setSignedIn(value));
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        const session = await fetchAuthSession();
        updateSignedIn(!!session.tokens?.accessToken);
      } catch (err: any) {
        console.log("Session restore error:", err);

        // Only force sign-out for errors that positively mean the session
        // is invalid. Anything else (network error, or some other
        // unrecognized failure) falls back to the last known (persisted)
        // state instead — treating it as signed-out would bounce a
        // signed-in user to the Auth stack, and signIn would then throw
        // UserAlreadyAuthenticatedException.
        if (SESSION_INVALID_ERROR_NAMES.has(err?.name)) {
          updateSignedIn(false);
        }
      } finally {
        setCheckingSession(false);
      }
    };

    checkSession();

    const unsubscribe = Hub.listen("auth", ({ payload }) => {
      if (payload.event === "signedIn") updateSignedIn(true);
      if (payload.event === "signedOut") updateSignedIn(false);
    });

    return unsubscribe;
  }, []);

  if (checkingSession) {
    return <View style={{ flex: 1, backgroundColor: COLORS.background }} />;
  }

  return (
    <>
      <StatusBar
        style={Platform.OS === "ios" ? "dark" : "light"}
        backgroundColor={COLORS.primary}
      />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isSignedIn ? (
          <Stack.Screen name="Auth" component={AuthStack} />
        ) : (
          <Stack.Screen name="Main" component={MainTabs} />
        )}
      </Stack.Navigator>
    </>
  );
};

export default RootNavigator;
