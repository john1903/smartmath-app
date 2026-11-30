import React, { FC, useEffect, useState } from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { StatusBar } from "expo-status-bar";
import { Platform, View } from "react-native";
import { fetchAuthSession } from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";

import AuthStack from "./AuthStack";
import MainTabs from "./MainTabs";
import COLORS from "../theme/colors";

// Define Root Stack param types
export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootNavigator: FC = () => {
  const [checkingSession, setCheckingSession] = useState(true);
  const [isSignedIn, setIsSignedIn] = useState(false);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const session = await fetchAuthSession();
        setIsSignedIn(!!session.tokens?.accessToken);
      } catch (err) {
        console.log("Session restore error:", err);
        setIsSignedIn(false);
      } finally {
        setCheckingSession(false);
      }
    };

    checkSession();

    const unsubscribe = Hub.listen("auth", ({ payload }) => {
      if (payload.event === "signedIn") setIsSignedIn(true);
      if (payload.event === "signedOut") setIsSignedIn(false);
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
