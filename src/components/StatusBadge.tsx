import React from "react";
import { Text, View, StyleSheet, ViewStyle, TextStyle } from "react-native";
import FONTSIZE from "../theme/fontsSize";
import FONTS from "../theme/fonts";
import COLORS from "../theme/colors";
import { useTranslation } from "react-i18next";

type StatusType =
  | "solve"
  | "correct"
  | "pending"
  | "incorrect"
  | "failed"
  | "completed"
  | string;

interface StatusBadgeProps {
  status: StatusType;
}

const STATUS_STYLES: Record<string, ViewStyle> = {
  solve: { backgroundColor: COLORS.primary },
  correct: { backgroundColor: "#3CCB3C" },
  pending: { backgroundColor: "#FFD54F" },
  incorrect: { backgroundColor: "#FD1207" },
  failed: { backgroundColor: "#FD1207" },
  completed: { backgroundColor: "#3CCB3C" },
};

const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const { t } = useTranslation();
  const style = STATUS_STYLES[status] || { backgroundColor: "#999" };

  return (
    <View style={[styles.badge, style]}>
      <Text style={styles.text}>{t(`status.${status}`)}</Text>
    </View>
  );
};

export default StatusBadge;

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 15,
    paddingVertical: 6,
    borderRadius: 60,
  },
  text: {
    color: "#fff",
    fontSize: FONTSIZE.size14,
    fontFamily: FONTS.UrbanistMedium,
  },
});
