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

        // A network error only means we couldn't *refresh* the token —
        // Amplify keeps the stored tokens in this case. Treating it as
        // signed-out here would bounce a signed-in user to the Auth stack,
        // and signIn would then throw UserAlreadyAuthenticatedException.
        // Fall back to the last known (persisted) state instead.
        if (err?.name !== "NetworkError") {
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
