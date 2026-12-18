import { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type AlertButton,
  type AlertOptions,
} from "react-native";
import { useI18n } from "../hooks/useI18n";
import { usePalette } from "../theme/colors";

interface AlertRequest {
  title: string;
  message?: string;
  buttons: AlertButton[];
  cancelable: boolean;
  onDismiss?: () => void;
}

type Listener = (req: AlertRequest) => void;
let activeListener: Listener | null = null;
const pendingQueue: AlertRequest[] = [];

function enqueueAndroidAlert(
  title: string,
  message?: string,
  buttons?: AlertButton[],
  options?: AlertOptions,
) {
  const req: AlertRequest = {
    title,
    message,
    buttons: buttons && buttons.length > 0 ? buttons : [],
    cancelable: options?.cancelable !== false,
    onDismiss: options?.onDismiss,
  };
  if (activeListener) {
    activeListener(req);
  } else {
    pendingQueue.push(req);
  }
}

/**
 * 现代圆角弹窗宿主：在 Android 端接管 `Alert.alert`，替换掉复古的原生灰框弹窗；
 * iOS 端保留系统原生毛玻璃 UIAlertController。
 */
export function AppAlertHost() {
  const palette = usePalette();
  const { t } = useI18n();
  const [queue, setQueue] = useState<AlertRequest[]>([]);

  useEffect(() => {
    if (Platform.OS !== "android") return;

    const originalAlert = Alert.alert.bind(Alert);
    const pushReq: Listener = (req) => {
      setQueue((prev) => [...prev, req]);
    };
    activeListener = pushReq;

    if (pendingQueue.length > 0) {
      const flushed = pendingQueue.splice(0, pendingQueue.length);
      setQueue((prev) => [...prev, ...flushed]);
    }

    Alert.alert = (title, message, buttons, options) => {
      enqueueAndroidAlert(title ?? "", message ?? undefined, buttons, options);
    };

    return () => {
      Alert.alert = originalAlert;
      if (activeListener === pushReq) {
        activeListener = null;
      }
    };
  }, []);

  if (Platform.OS !== "android") return null;

  const current = queue[0];
  if (!current) return null;

  const buttons: AlertButton[] =
    current.buttons.length > 0
      ? current.buttons
      : [{ text: t("common.confirm"), style: "default" }];

  const closeCurrent = (callback?: () => void) => {
    setQueue((prev) => prev.slice(1));
    if (callback) {
      // 等弹窗关闭一帧再触发回调，避免叠加弹窗或页面跳转卡顿
      setTimeout(callback, 16);
    }
  };

  const handleBackdropDismiss = () => {
    if (!current.cancelable) return;
    const cancelBtn = buttons.find((b) => b.style === "cancel");
    closeCurrent(() => {
      cancelBtn?.onPress?.();
      current.onDismiss?.();
    });
  };

  const isHorizontal = buttons.length === 2;
  const surfaceBg = palette.dark ? "#1e2028" : "#ffffff";
  const borderCol = palette.dark
    ? "rgba(255,255,255,0.12)"
    : "rgba(15,23,42,0.08)";
  const secondaryBtnBg = palette.dark
    ? "rgba(255,255,255,0.09)"
    : "rgba(15,23,42,0.06)";
  const destructiveColor = palette.danger ?? "#ef4444";

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleBackdropDismiss}
    >
      <Pressable
        style={styles.backdrop}
        onPress={handleBackdropDismiss}
      >
        <Pressable
          style={[
            styles.card,
            {
              backgroundColor: surfaceBg,
              borderColor: borderCol,
            },
          ]}
          onPress={(e) => e.stopPropagation()}
        >
          <Text style={[styles.title, { color: palette.text }]}>
            {current.title}
          </Text>
          {current.message ? (
            <ScrollView
              style={styles.messageScroll}
              contentContainerStyle={styles.messageContent}
              showsVerticalScrollIndicator={false}
            >
              <Text style={[styles.message, { color: palette.textSecondary }]}>
                {current.message}
              </Text>
            </ScrollView>
          ) : null}

          <View
            style={[
              styles.actions,
              isHorizontal ? styles.actionsRow : styles.actionsCol,
            ]}
          >
            {buttons.map((btn, idx) => {
              const isCancel = btn.style === "cancel";
              const isDestructive = btn.style === "destructive";
              const isPrimary =
                !isCancel &&
                !isDestructive &&
                idx === buttons.length - 1;

              const bgColor = isDestructive
                ? destructiveColor
                : isPrimary
                  ? palette.accent
                  : secondaryBtnBg;
              const textColor =
                isDestructive || isPrimary ? "#ffffff" : palette.text;

              return (
                <Pressable
                  key={`${btn.text ?? "btn"}-${idx}`}
                  style={({ pressed }) => [
                    styles.btn,
                    isHorizontal ? styles.btnHalf : styles.btnFull,
                    { backgroundColor: bgColor },
                    pressed && styles.btnPressed,
                  ]}
                  onPress={() => closeCurrent(() => btn.onPress?.())}
                >
                  <Text
                    style={[
                      styles.btnText,
                      { color: textColor },
                      (isPrimary || isDestructive) && styles.btnTextBold,
                    ]}
                    numberOfLines={1}
                  >
                    {btn.text ?? t("common.confirm")}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.48)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 28,
  },
  card: {
    width: "100%",
    maxWidth: 340,
    borderRadius: 24,
    borderWidth: 1,
    paddingTop: 22,
    paddingHorizontal: 20,
    paddingBottom: 18,
    elevation: 18,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    textAlign: "center",
    letterSpacing: -0.2,
  },
  messageScroll: {
    marginTop: 10,
    maxHeight: 280,
  },
  messageContent: {
    paddingBottom: 2,
  },
  message: {
    fontSize: 14.5,
    lineHeight: 21,
    textAlign: "center",
  },
  actions: {
    marginTop: 20,
    gap: 10,
  },
  actionsRow: {
    flexDirection: "row",
  },
  actionsCol: {
    flexDirection: "column",
  },
  btn: {
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  btnHalf: {
    flex: 1,
  },
  btnFull: {
    width: "100%",
  },
  btnPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.985 }],
  },
  btnText: {
    fontSize: 15,
    fontWeight: "500",
  },
  btnTextBold: {
    fontWeight: "600",
  },
});
