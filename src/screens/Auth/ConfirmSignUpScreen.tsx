import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { useTranslation } from "react-i18next";
import { useDispatch } from "react-redux";
import { RouteProp } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";

import CustomBackground from "../../components/CustomBackground";
import AnimatedInput from "../../components/AnimatedInput";
import BackButton from "../../components/BackButton";
import CustomButton from "../../components/CustomButton";
import COLORS from "../../theme/colors";
import FONTSIZE from "../../theme/fontsSize";
import FONTS from "../../theme/fonts";
import { setLoading } from "../../store/loading";
import {
  useConfirmSignUpMutation,
  useResendSignUpCodeMutation,
} from "../../services/authSlice";
import { RootStackParamList } from "../../navigation/types";

interface ConfirmSignUpScreenProps {
  navigation: NativeStackNavigationProp<RootStackParamList, "ConfirmSignUp">;
  route: RouteProp<RootStackParamList, "ConfirmSignUp">;
}

const ConfirmSignUpScreen: React.FC<ConfirmSignUpScreenProps> = ({
  navigation,
  route,
}) => {
  const dispatch = useDispatch();
  const { t } = useTranslation();
  const { email } = route.params;

  const [confirmSignUp] = useConfirmSignUpMutation();
  const [resendSignUpCode] = useResendSignUpCodeMutation();

  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const confirmFunc = async (): Promise<void> => {
    if (!code.trim()) {
      setError(t("validation.confirmation_code_required"));
      return;
    }

    dispatch(setLoading(true));
    await confirmSignUp({
      data: { email, confirmationCode: code.trim() },
      navigation,
    });
  };

  const resendFunc = async (): Promise<void> => {
    dispatch(setLoading(true));
    await resendSignUpCode({ email });
  };

  return (
    <CustomBackground showImage={false}>
      <KeyboardAwareScrollView
        contentContainerStyle={styles.container}
        enableOnAndroid={true}
        extraScrollHeight={20}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <BackButton onPress={() => navigation.goBack()} />

        <View style={styles.innerContainer}>
          <View>
            <View style={styles.mainTitleContainer}>
              <Text style={styles.title}>{t("confirmAccount")}</Text>
              <Text style={styles.subtitle}>
                {t("confirmAccountSubtitle", { email })}
              </Text>
            </View>

            <View style={styles.inputWrapper}>
              <AnimatedInput
                label={t("confirmationCode")}
                value={code}
                onChangeText={(text: string) => {
                  setCode(text);
                  setError("");
                }}
                error={error}
                keyboardType="number-pad"
              />
              {error && <Text style={styles.errorTextAbsolute}>{error}</Text>}
            </View>

            <CustomButton
              title={t("confirm")}
              buttonStyle={{ width: "100%", marginVertical: 10 }}
              textStyle={{
                color: COLORS.white,
                fontSize: FONTSIZE.size16,
                fontFamily: FONTS.UrbanistSemiBold,
                includeFontPadding: false,
              }}
              onPress={confirmFunc}
            />

            <TouchableOpacity style={styles.resendBtn} onPress={resendFunc}>
              <Text style={styles.resendText}>{t("resendCode")}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.footerText}>
            {t("terms_text")} <Text style={styles.link}>{t("terms")}</Text>{" "}
            {t("and")} <Text style={styles.link}>{t("privacy")}</Text>.
          </Text>
        </View>
      </KeyboardAwareScrollView>
    </CustomBackground>
  );
};

export default ConfirmSignUpScreen;

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    marginTop: 20,
    marginHorizontal: 20,
    paddingBottom: 40,
  },
  innerContainer: {
    marginHorizontal: 20,
    flex: 1,
    justifyContent: "space-between",
  },
  mainTitleContainer: {
    marginVertical: 10,
  },
  title: {
    fontSize: FONTSIZE.size41,
    fontFamily: FONTS.UrbanistSemiBold,
    color: COLORS.primary,
  },
  subtitle: {
    fontSize: FONTSIZE.size15,
    fontFamily: FONTS.UrbanistMedium,
    color: COLORS.secondary,
  },
  inputWrapper: {
    position: "relative",
    marginTop: 10,
  },
  errorTextAbsolute: {
    position: "absolute",
    bottom: -8,
    left: 22,
    fontSize: FONTSIZE.size12,
    color: COLORS.danger,
    fontFamily: FONTS.UrbanistRegular,
  },
  resendBtn: {
    alignSelf: "center",
    marginTop: 10,
  },
  resendText: {
    color: COLORS.black,
    fontSize: FONTSIZE.size14,
    fontFamily: FONTS.UrbanistSemiBold,
  },
  footerText: {
    marginTop: 20,
    textAlign: "center",
    fontSize: FONTSIZE.size12,
    fontFamily: FONTS.UrbanistRegular,
    color: COLORS.secondary,
  },
  link: {
    color: COLORS.black,
    fontSize: FONTSIZE.size12,
    fontFamily: FONTS.UrbanistSemiBold,
  },
});
