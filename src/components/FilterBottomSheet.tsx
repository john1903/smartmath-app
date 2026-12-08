import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  StyleSheet,
  ScrollView,
  Modal,
  Animated,
  Dimensions,
} from "react-native";
import { Entypo } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";

import COLORS from "../theme/colors";
import FONTSIZE from "../theme/fontsSize";
import FONTS from "../theme/fonts";
import CategoryButton from "./CategoryButton";
import CustomButton from "./CustomButton";
import { useSelector } from "react-redux";

interface FilterBottomSheetProps {
  isVisible: boolean;
  onClose: () => void;
  onApply: (filters: {
    difficultyLevel?: string;
    exerciseType?: string;
    categoryId?: string;
  }) => void;
  currentFilters?: {
    difficultyLevel?: string;
    exerciseType?: string;
    categoryId?: string;
  };
}

const SHEET_HEIGHT = Dimensions.get("window").height * 0.85;
const ANIMATION_DURATION = 220;

const FilterBottomSheet: React.FC<FilterBottomSheetProps> = ({
  isVisible,
  onClose,
  onApply,
  currentFilters,
}) => {
  const { t } = useTranslation();

  const { allCategories } = useSelector((state: any) => state?.categories);

  const OPTIONS = {
    difficultyLevel: ["easy", "medium", "hard"],
    exerciseType: [
      "multipleChoice",
      "trueFalse",
      "matching",
      "openEnded",
      "singleChoice",
    ],
  };

  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>("");
  const [selectedTaskType, setSelectedTaskType] = useState<string>("");

  const [isMounted, setIsMounted] = useState(isVisible);
  const translateY = useRef(new Animated.Value(SHEET_HEIGHT)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;
  // Guards the close animation's completion callback against being applied
  // after a fast close->reopen already started a newer animation on the
  // same Animated.Value — without this, the stale callback can unmount the
  // sheet (isMounted=false) right after the reopen remounted it.
  const animationToken = useRef(0);

  useEffect(() => {
    const token = ++animationToken.current;
    if (isVisible) {
      setSelectedCategory(currentFilters?.categoryId || "");
      setSelectedDifficulty(currentFilters?.difficultyLevel || "");
      setSelectedTaskType(currentFilters?.exerciseType || "");
      setIsMounted(true);
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (isMounted) {
      Animated.parallel([
        Animated.timing(translateY, {
          toValue: SHEET_HEIGHT,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: ANIMATION_DURATION,
          useNativeDriver: true,
        }),
      ]).start(() => {
        if (animationToken.current === token) setIsMounted(false);
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible, currentFilters]);

  const handleApply = () => {
    onApply({
      categoryId: selectedCategory,
      difficultyLevel: selectedDifficulty,
      exerciseType: selectedTaskType,
    });
    onClose();
  };

  const handleCancel = () => {
    setSelectedDifficulty("");
    setSelectedTaskType("");
    setSelectedCategory("");

    onApply({
      categoryId: "",
      difficultyLevel: "",
      exerciseType: "",
    });

    onClose();
  };

  if (!isMounted) return null;

  return (
    <Modal visible transparent animationType="none" onRequestClose={handleCancel}>
      <View style={styles.modalRoot}>
        <TouchableWithoutFeedback onPress={handleCancel}>
          <Animated.View
            style={[styles.backdrop, { opacity: backdropOpacity }]}
          />
        </TouchableWithoutFeedback>

        <Animated.View
          style={[
            styles.container,
            { transform: [{ translateY }] },
          ]}
        >
          <View style={{ width: "100%", alignItems: "center", marginTop: 10 }}>
            <View style={styles.sheetHandle} />
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.filterSection}>
              <Text style={styles.title}>{t("filter.title")}</Text>
              <TouchableOpacity onPress={handleCancel} style={styles.crossCircle}>
                <Entypo name="cross" size={14} color="black" />
              </TouchableOpacity>
            </View>

            <Text style={styles.sectionTitle}>{t("filter.categories")}</Text>
            <View style={styles.row}>
              {allCategories.length >= 1 ? (
                allCategories.map((item: any) => (
                  <CategoryButton
                    key={item?.id}
                    label={item?.name}
                    active={item?.id === selectedCategory}
                    onPress={() =>
                      setSelectedCategory(
                        item?.id === selectedCategory ? "" : item?.id
                      )
                    }
                    textStyle={{ fontSize: FONTSIZE.size12 }}
                  />
                ))
              ) : (
                <Text
                  style={{
                    width: "100%",
                    textAlign: "center",
                    color: COLORS.secondary,
                  }}
                >
                  {t("no_categories_found")}
                </Text>
              )}
            </View>

            <View style={styles.spacing} />

            <Text style={styles.sectionTitle}>{t("filter.difficulty")}</Text>
            <View style={styles.row}>
              {OPTIONS.difficultyLevel.map((item) => (
                <CategoryButton
                  key={item}
                  label={t(`difficulty.${item}`)}
                  active={item === selectedDifficulty}
                  onPress={() =>
                    setSelectedDifficulty(item === selectedDifficulty ? "" : item)
                  }
                  textStyle={{ fontSize: FONTSIZE.size12 }}
                />
              ))}
            </View>

            <View style={styles.spacing} />

            <Text style={styles.sectionTitle}>{t("filter.taskType")}</Text>
            <View style={styles.row}>
              {OPTIONS.exerciseType.map((item) => (
                <CategoryButton
                  key={item}
                  label={t(`taskType.${item}`)}
                  active={item === selectedTaskType}
                  onPress={() =>
                    setSelectedTaskType(item === selectedTaskType ? "" : item)
                  }
                  textStyle={{ fontSize: FONTSIZE.size12 }}
                />
              ))}
            </View>
          </ScrollView>

          <View style={styles.footer}>
            <CustomButton
              title={t("actions.cancel")}
              buttonStyle={{
                flex: 1,
                backgroundColor: COLORS.white,
                borderColor: COLORS.borderColor2,
              }}
              textStyle={{
                color: COLORS.black,
                fontSize: FONTSIZE.size14,
                fontFamily: FONTS.UrbanistSemiBold,
                includeFontPadding: false,
              }}
              onPress={handleCancel}
            />

            <CustomButton
              title={t("actions.apply")}
              buttonStyle={{ flex: 1 }}
              textStyle={{
                color: COLORS.white,
                fontSize: FONTSIZE.size14,
                fontFamily: FONTS.UrbanistSemiBold,
                includeFontPadding: false,
              }}
              onPress={handleApply}
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: "flex-end",
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  container: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: 20,
    maxHeight: "85%",
  },
  scrollContent: {
    paddingBottom: 10,
  },
  sheetHandle: {
    backgroundColor: COLORS.secondary,
    height: 4,
    borderRadius: 40,
    width: "20%",
  },
  filterSection: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 20,
  },
  crossCircle: {
    width: 20,
    height: 20,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: COLORS.black,
    justifyContent: "center",
    alignItems: "center",
  },
  spacing: {
    marginVertical: 10,
  },
  title: {
    fontSize: FONTSIZE.size20,
    fontFamily: FONTS.UrbanistMedium,
    color: COLORS.secondary,
  },
  sectionTitle: {
    fontSize: FONTSIZE.size16,
    fontFamily: FONTS.UrbanistMedium,
    color: COLORS.black,
    marginVertical: 10,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 5,
    marginTop: 5,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginVertical: 25,
    gap: 10,
  },
});

export default FilterBottomSheet;
