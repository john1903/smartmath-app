import React from "react";
import { Text, StyleSheet, TextStyle } from "react-native";

import COLORS from "../theme/colors";
import FONTS from "../theme/fonts";
import FONTSIZE from "../theme/fontsSize";

interface EmptyStateProps {
  message: string;
  style?: TextStyle;
}

const EmptyState: React.FC<EmptyStateProps> = ({ message, style }) => (
  <Text style={[styles.text, style]}>{message}</Text>
);

export default EmptyState;

const styles = StyleSheet.create({
  text: {
    textAlign: "center",
    marginTop: 20,
    fontSize: FONTSIZE.size16,
    fontFamily: FONTS.UrbanistRegular,
    color: COLORS.secondary,
  },
});
