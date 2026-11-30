import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import COLORS from "../theme/colors";
import FONTSIZE from "../theme/fontsSize";
import FONTS from "../theme/fonts";
import CustomButton from "./CustomButton";
import i18n from "../i18n/i18n";

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.log("ErrorBoundary caught an error:", error, info?.componentStack);
  }

  handleRetry = (): void => {
    this.setState({ hasError: false });
  };

  render() {
    if (this.state.hasError) {
      return (
        <SafeAreaView style={styles.safeContent}>
          <View style={styles.container}>
            <Text style={styles.title}>{i18n.t("sorry")}</Text>
            <Text style={styles.message}>{i18n.t("somethingWentWrong")}</Text>
            <CustomButton
              title={i18n.t("retry")}
              onPress={this.handleRetry}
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
