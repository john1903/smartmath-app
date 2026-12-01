import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Updates from "expo-updates";

import COLORS from "../theme/colors";
import FONTSIZE from "../theme/fontsSize";
import FONTS from "../theme/fonts";
import CustomButton from "./CustomButton";
import i18n from "../i18n/i18n";
import { persistor } from "../store";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  retryCount: number;
}

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, retryCount: 0 };
  }

  static getDerivedStateFromError(): Partial<ErrorBoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.log("ErrorBoundary caught an error:", error, info?.componentStack);
  }

  handleRetry = (): void => {
    this.setState((prev) => ({
      hasError: false,
      retryCount: prev.retryCount + 1,
    }));
  };

  // A plain Retry just re-renders the same tree, which does nothing for a
  // crash caused by bad persisted state (e.g. a stale shape left behind by
  // a schema migration) — it will immediately crash again. Once that's
  // happened, offer a way out that actually changes something: only the
  // `auth` slice is persisted (see store/index.ts's persistConfig), so
  // clearing it really is just a sign-out, then reload the JS bundle from
  // scratch with a clean slate.
  handleLogout = async (): Promise<void> => {
    try {
      await persistor.purge();
    } catch (err) {
      console.log("ErrorBoundary persistor.purge() failed:", err);
    }

    try {
      await Updates.reloadAsync();
    } catch (err) {
      // Updates.reloadAsync() isn't available outside a production/EAS
      // Update build (e.g. Expo Go, a plain dev client) — fall back to a
      // normal retry; the persisted state is already cleared either way.
      console.log("ErrorBoundary Updates.reloadAsync() failed:", err);
      this.handleRetry();
    }
  };

  render() {
    if (this.state.hasError) {
      const retryFailed = this.state.retryCount > 0;

      return (
        <SafeAreaView style={styles.safeContent}>
          <View style={styles.container}>
            <Text style={styles.title}>{i18n.t("sorry")}</Text>
            <Text style={styles.message}>
              {retryFailed
                ? i18n.t("errorPersistedMessage")
                : i18n.t("somethingWentWrong")}
            </Text>
            <CustomButton
              title={retryFailed ? i18n.t("logout") : i18n.t("retry")}
              onPress={retryFailed ? this.handleLogout : this.handleRetry}
              buttonStyle={styles.button}
            />
          </View>
        </SafeAreaView>
      );
    }

    return this.props.children;
  }
}

const styles = StyleSheet.create({
  safeContent: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  title: {
    fontSize: FONTSIZE.size20,
    fontFamily: FONTS.UrbanistSemiBold,
    color: COLORS.black,
    marginBottom: 8,
  },
  message: {
    fontSize: FONTSIZE.size14,
    fontFamily: FONTS.UrbanistRegular,
    color: COLORS.secondary,
    textAlign: "center",
    marginBottom: 24,
  },
  button: {
    minWidth: 160,
  },
});

export default ErrorBoundary;
