import React, { useRef } from "react";
import {
  View,
  StyleSheet,
  ViewStyle,
  StyleProp,
  TextStyle,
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

  return (
    <View style={[styles.container, style]}>
      <MathJax
        html={`
          <html>
            <head>
              <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
              <link href="https://fonts.googleapis.com/css2?family=Urbanist:wght@500&display=swap" rel="stylesheet">
              <style>
                body {
                  font-family: 'Urbanist', sans-serif;
                  font-weight: 500;
                  font-size: ${fontSize}px;
                  color: ${color};
                  padding: 0;
                  margin: 0;
                  letter-spacing: 0.5px;
                  line-height: 1.4;
                  overflow-x: auto;
                  overflow-y: hidden;
                  -webkit-overflow-scrolling: touch;
                }
                mjx-container {
                  display: inline-block !important;
                }
                mjx-container[display="true"] {
                  display: block !important;
                  overflow-x: visible !important;
                  white-space: nowrap;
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
              <script type="text/javascript">
                // Enable touch scrolling for display math
                window.addEventListener('DOMContentLoaded', function() {
                  var body = document.body;
                  var startX = 0;
                  var scrollLeft = 0;
                  
                  body.addEventListener('touchstart', function(e) {
                    startX = e.touches[0].pageX;
                    scrollLeft = body.scrollLeft;
                  }, { passive: true });
                  
                  body.addEventListener('touchmove', function(e) {
                    if (e.touches && e.touches[0]) {
                      var touch = e.touches[0];
                      var walk = (touch.pageX - startX);
                      body.scrollLeft = scrollLeft - walk;
                    }
                  }, { passive: true });
                });
              </script>
            </head>
            <body>
              <span>${normalizeLatex(formula)}</span>
            </body>
          </html>
        `}
        mathJaxOptions={mathJaxOptions}
        style={{ backgroundColor: "transparent" }}
        onLoadStart={handleLoadStart}
        onLoadEnd={handleLoadEnd}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
    justifyContent: "center",
  },
});

export default MathRenderer;
