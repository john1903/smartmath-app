// import "dotenv/config";

// export default {
//   expo: {
//     name: "SmartMath",
//     slug: "SmartMath",
//     version: "1.0.0",
//     platforms: ["ios", "android"],
//     orientation: "portrait",
//     icon: "./assets/icon.png",
//     userInterfaceStyle: "automatic",
//     newArchEnabled: true,
//     assetBundlePatterns: ["**/*"],
//     assets: ["./assets/fonts/"],
//     splash: {
//       image: "./assets/splash-icon.png",
//       resizeMode: "contain",
//       backgroundColor: "#ffffff",
//     },
//     ios: {
//       bundleIdentifier: "pl.smartmath.app",
//       supportsTablet: true,
//       infoPlist: {
//         NSCameraUsageDescription:
//           "This app uses the camera to allow users to take and upload photos.",
//         NSPhotoLibraryUsageDescription:
//           "This app needs access to your photo library so you can upload and share images.",
//         NSDocumentPickerUsageDescription:
//           "This app needs access to documents for uploads and learning material.",
//       },
//     },
//     android: {
//       package: "pl.smartmath.app",
//       adaptiveIcon: {
//         foregroundImage: "./assets/adaptive-icon.png",
//         backgroundColor: "#ffffff",
//       },
//       permissions: [
//         "CAMERA",
//         "READ_EXTERNAL_STORAGE",
//         "WRITE_EXTERNAL_STORAGE",
//       ],
//       edgeToEdgeEnabled: true,
//     },
//     web: {
//       favicon: "./assets/favicon.png",
//     },
//     plugins: ["expo-font", "expo-asset", "expo-localization"],
//     extra: {
//       API_URL: process.env.API_URL,
//       eas: {
//         projectId: "f61905c9-ee9f-4931-bbae-bb6102a51c66",
//       },
//     },
//     owner: "jan.gluzniewicz",
//     runtimeVersion: {
//       policy: "appVersion",
//     },
//     updates: {
//       url: "https://u.expo.dev/f61905c9-ee9f-4931-bbae-bb6102a51c66",
//     },
//   },
// };

import "dotenv/config";
import { ExpoConfig, ConfigContext } from "expo/config";

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: "SmartMath",
  slug: "SmartMath",
  // Bumped: this release adds native modules (Amplify RN adapter,
  // react-native-get-random-values) that older 1.0.0 binaries don't have.
  // runtimeVersion is set manually (bare workflow doesn't support policies)
  // and bumped alongside version to stop EAS Update from serving this JS
  // bundle as an OTA update to those older binaries.
  version: "1.1.0",
  platforms: ["ios", "android"],
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "automatic",
  assetBundlePatterns: ["**/*"],
  ios: {
    bundleIdentifier: "pl.smartmath.app",
    supportsTablet: true,
    infoPlist: {
      NSCameraUsageDescription:
        "This app uses the camera to allow users to take and upload photos.",
      NSPhotoLibraryUsageDescription:
        "This app needs access to your photo library so you can upload and share images.",
      NSDocumentPickerUsageDescription:
        "This app needs access to documents for uploads and learning material.",
    },
  },
  android: {
    package: "pl.smartmath.app",
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#ffffff",
    },
    permissions: ["CAMERA", "READ_EXTERNAL_STORAGE", "WRITE_EXTERNAL_STORAGE"],
  },
  web: {
    favicon: "./assets/favicon.png",
  },
  plugins: [
    "expo-font",
    "expo-asset",
    "expo-localization",
    "expo-status-bar",
    "@react-native-community/datetimepicker",
    [
      "expo-splash-screen",
      {
        image: "./assets/splash-icon.png",
        resizeMode: "contain",
        backgroundColor: "#ffffff",
      },
    ],
  ],
  extra: {
    API_URL: process.env.API_URL,
    COGNITO_USER_POOL_ID: process.env.COGNITO_USER_POOL_ID,
    COGNITO_USER_POOL_CLIENT_ID: process.env.COGNITO_USER_POOL_CLIENT_ID,
    eas: {
      projectId: "f61905c9-ee9f-4931-bbae-bb6102a51c66",
    },
  },
  owner: "jan.gluzniewicz",
  runtimeVersion: "1.1.0",
  updates: {
    url: "https://u.expo.dev/f61905c9-ee9f-4931-bbae-bb6102a51c66",
  },
});
