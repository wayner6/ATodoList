import { Platform, View, type ColorValue, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { GlassView, isLiquidGlassAvailable, type GlassStyle } from "expo-glass-effect";
import { usePalette } from "../theme/colors";

let _liquidGlassSupported: boolean | null = null;

export function supportsLiquidGlass(): boolean {
  if (_liquidGlassSupported !== null) return _liquidGlassSupported;
  if (Platform.OS !== "ios") {
    _liquidGlassSupported = false;
    return false;
  }
  try {
    _liquidGlassSupported = isLiquidGlassAvailable();
  } catch {
    _liquidGlassSupported = false;
  }
  return _liquidGlassSupported;
}

export interface LiquidGlassSurfaceProps extends Omit<ViewProps, "style"> {
  style?: StyleProp<ViewStyle>;
  /** 非 iOS 26 设备（Android / 旧版 iOS）使用的兜底背景色 */
  fallbackBackgroundColor?: ColorValue;
  /** 液态玻璃风格，默认 regular */
  glassStyle?: GlassStyle;
  /** 是否开启 iOS 26 触摸流光交互（适合按钮与胶囊） */
  interactive?: boolean;
  /** 可选液态玻璃染色 */
  tintColor?: ColorValue;
}

/**
 * iOS 26+ 使用苹果原生 UIGlassEffect 液态玻璃（自动跟随应用深浅色）；
 * Android 与旧版 iOS 自动平滑降级为普通 View + fallbackBackgroundColor。
 */
export function LiquidGlassSurface({
  style,
  fallbackBackgroundColor,
  glassStyle = "regular",
  interactive = false,
  tintColor,
  children,
  ...rest
}: LiquidGlassSurfaceProps) {
  const palette = usePalette();

  if (supportsLiquidGlass()) {
    return (
      <GlassView
        glassEffectStyle={glassStyle}
        isInteractive={interactive}
        colorScheme={palette.dark ? "dark" : "light"}
        tintColor={tintColor}
        style={style}
        {...rest}
      >
        {children}
      </GlassView>
    );
  }

  return (
    <View
      style={[
        style,
        fallbackBackgroundColor != null
          ? { backgroundColor: fallbackBackgroundColor }
          : null,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}
