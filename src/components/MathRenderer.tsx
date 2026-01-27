// import React, { useRef } from "react";
// import {
//   View,
//   StyleSheet,
//   ViewStyle,
//   StyleProp,
//   TextStyle,
// } from "react-native";
// import MathJax from "react-native-mathjax";
// import { normalizeLatex } from "../utils/helpers";
// import COLORS from "../theme/colors";
// import { setLoading } from "../store/loading";
// import { useDispatch } from "react-redux";

// interface MathRendererProps {
//   formula: any;
//   style?: StyleProp<ViewStyle | TextStyle>;
//   selected?: boolean;
//   fontSize?: number;
// }

// const MathRenderer: React.FC<MathRendererProps> = ({
//   formula,
//   style,
//   selected = false,
//   fontSize = 16,
// }) => {
//   const color = selected ? COLORS.white : COLORS.black;
//   const dispatch = useDispatch();

//   // Track if it's the first load
//   const isFirstLoad = useRef(true);

//   const handleLoadStart = () => {
//     if (isFirstLoad.current) {
//       dispatch(setLoading(true));
//     }
//   };

//   const handleLoadEnd = () => {
//     if (isFirstLoad.current) {
//       setTimeout(() => {
//         dispatch(setLoading(false));
//         isFirstLoad.current = false; // ✅ Mark first load as complete
//       }, 800);
//     }
//   };

//   return (
//     <View style={[styles.container, style]}>
//       <MathJax
//         html={`
//           <html>
//             <head>
//               <link href="https://fonts.googleapis.com/css2?family=Urbanist:wght@500&display=swap" rel="stylesheet">
//               <style>
//                 body, span, mjx-container {
//                   font-family: 'Urbanist', sans-serif;
//                   font-weight: 500;
//                   font-size: ${fontSize}px;
//                   color: ${color};
//                   padding: 0;
//                   margin: 0;
//                 }
//               </style>
//             </head>
//             <body>
//               <span>${normalizeLatex(formula)}</span>
//             </body>
//           </html>
//         `}
//         mathJaxOptions={{
//           messageStyle: "none",
//           extensions: ["tex2jax.js"],
//           jax: ["input/TeX", "output/HTML-CSS"],
//           tex2jax: {
//             inlineMath: [
//               ["$", "$"],
//               ["\\(", "\\)"],
//             ],
//             displayMath: [
//               ["$$", "$$"],
//               ["\\[", "\\]"],
//             ],
//             processEscapes: true,
//           },
//           "HTML-CSS": {
//             availableFonts: [],
//             webFont: "none",
//           },
//         }}
//         style={{ backgroundColor: "transparent" }}
//         onLoadStart={handleLoadStart}
//         onLoadEnd={handleLoadEnd}
//       />
//     </View>
//   );
// };

// const styles = StyleSheet.create({
//   container: {
//     width: "100%",
//     justifyContent: "center",
//   },
// });

// export default MathRenderer;

import React, { useRef } from "react";
import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
  TextStyle,
  ScrollView,
} from "react-native";
import MathJax from "react-native-mathjax";
import { normalizeLatex } from "../utils/helpers";
import COLORS from "../theme/colors";
import { setLoading } from "../store/loading";
import { useDispatch } from "react-redux";

interface MathRendererProps {
  formula: any;
  style?: StyleProp<ViewStyle | TextStyle>;
  selected?: boolean;
  fontSize?: number;
}

// Timeout to ensure WebView and MathJax fully initialize before hiding loader
const WEBVIEW_INITIALIZATION_TIMEOUT = 1500;

const MathRenderer: React.FC<MathRendererProps> = ({
  formula,
  style,
  selected = false,
  fontSize = 16,
}) => {
  const color = selected ? COLORS.white : COLORS.black;
  const dispatch = useDispatch();

  const isFirstLoad = useRef(true);

  const handleLoadStart = () => {
    if (isFirstLoad.current) {
      dispatch(setLoading(true));
    }
  };

  const handleLoadEnd = () => {
    if (isFirstLoad.current) {
      setTimeout(() => {
        dispatch(setLoading(false));
        isFirstLoad.current = false;
      }, WEBVIEW_INITIALIZATION_TIMEOUT);
    }
  };

  // Check if formula contains display math ($$...$$) with improved detection
  const hasDisplayMath = formula && /(?<!\\)\$\$[\s\S]*?\$\$|(?<!\\)\\\[[\s\S]*?\\\]/.test(formula);

  // Common MathJax configuration
  const mathJaxOptions = {
    messageStyle: "none",
    extensions: ["tex2jax.js"],
    jax: ["input/TeX", "output/SVG"],
    tex2jax: {
      inlineMath: [
        ["$", "$"],
        ["\\(", "\\)"],
      ],
      displayMath: [
        ["$$", "$$"],
        ["\\[", "\\]"],
      ],
      processEscapes: true,
    },
    SVG: {
      scale: 100,
      font: "TeX",
      matchFontHeight: true,
      mtextFontInherit: true,
    },
  };

  const generateHTML = (includeOverflow: boolean = false) => `
    <html>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
        <link href="https://fonts.googleapis.com/css2?family=Urbanist:wght@500&display=swap" rel="stylesheet">
        <style>
          html, body {
            margin: 0;
            padding: 0;
            ${includeOverflow ? 'overflow: visible; width: auto;' : ''}
          }
          body, span {
            font-family: 'Urbanist', sans-serif;
            font-weight: 500;
            font-size: ${fontSize}px;
            color: ${color};
            letter-spacing: 0.5px;
            line-height: 1.4;
            ${!includeOverflow ? 'padding: 0; margin: 0;' : ''}
          }
          mjx-container {
            display: inline-block !important;
            ${!includeOverflow ? 'max-width: 100%;' : ''}
          }
          mjx-mi {
            padding: 0 1px;
          }
          mjx-mo {
            padding: 0 1px;
          }
          mjx-sub {
            margin-left: 1px;
          }
        </style>
      </head>
      <body>
        <span>${normalizeLatex(formula)}</span>
      </body>
    </html>
  `;

  return (
    <View style={[styles.container, style]}>
      {hasDisplayMath ? (
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          nestedScrollEnabled={true}
          contentContainerStyle={styles.scrollContent}
        >
          <MathJax
            html={generateHTML(true)}
            mathJaxOptions={mathJaxOptions}
            style={{ backgroundColor: "transparent" }}
            onLoadStart={handleLoadStart}
            onLoadEnd={handleLoadEnd}
          />
        </ScrollView>
      ) : (
        <MathJax
          html={generateHTML(false)}
          mathJaxOptions={mathJaxOptions}
          style={{ backgroundColor: "transparent" }}
          onLoadStart={handleLoadStart}
          onLoadEnd={handleLoadEnd}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    justifyContent: "center",
  },
  scrollContent: {
    flexGrow: 1,
  },
});

export default MathRenderer;
