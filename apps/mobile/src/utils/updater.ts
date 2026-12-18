import { Alert, Linking, Platform } from "react-native";
import Constants from "expo-constants";
import {
  GITHUB_LATEST_RELEASE_API,
  applyUpdateMirror,
  extractReleaseNotes,
  isUpdateAvailable,
  parseGitHubRelease,
  resolveUpdateMirrorUrl,
  selectReleaseAsset,
  type MessageKey,
  type ReleaseAsset,
  type ReleaseInfo,
  type RuntimePlatform,
} from "@macrohard-todo/core";

export const MOBILE_APP_VERSION = Constants.expoConfig?.version ?? "0.1.0";

export interface MobileUpdateCheckResult {
  currentVersion: string;
  release: ReleaseInfo;
  hasUpdate: boolean;
  recommendedAsset: ReleaseAsset | null;
}

export async function checkForMobileUpdate(
  mirrorUrl?: string,
): Promise<MobileUpdateCheckResult> {
  const effectiveMirror = resolveUpdateMirrorUrl(mirrorUrl);
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12_000);
  const headers = {
    Accept: "application/vnd.github+json",
    "User-Agent": `DoLaToDo/${MOBILE_APP_VERSION} (${Platform.OS})`,
  };
  try {
    let resp: Response;
    if (effectiveMirror) {
      // 优先走内置加速源（国内无需等待直连超时），失败时再回退直连 GitHub API
      try {
        resp = await fetch(
          applyUpdateMirror(GITHUB_LATEST_RELEASE_API, effectiveMirror),
          { signal: controller.signal, headers },
        );
        if (!resp.ok) {
          resp = await fetch(GITHUB_LATEST_RELEASE_API, {
            signal: controller.signal,
            headers,
          });
        }
      } catch {
        resp = await fetch(GITHUB_LATEST_RELEASE_API, {
          signal: controller.signal,
          headers,
        });
      }
    } else {
      resp = await fetch(GITHUB_LATEST_RELEASE_API, {
        signal: controller.signal,
        headers,
      });
    }
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    const raw = await resp.json();
    const release = parseGitHubRelease(raw);
    if (!release) {
      throw new Error("Invalid release payload");
    }
    const runtime: RuntimePlatform =
      Platform.OS === "ios"
        ? { os: "ios", arch: "arm64", installKind: "ipa" }
        : { os: "android", arch: "arm64", installKind: "apk" };
    const { recommended } = selectReleaseAsset(release.assets, runtime);
    return {
      currentVersion: MOBILE_APP_VERSION,
      release,
      hasUpdate: isUpdateAvailable(MOBILE_APP_VERSION, release.version),
      recommendedAsset: recommended,
    };
  } finally {
    clearTimeout(timeout);
  }
}

export function showMobileUpdateAlert(
  info: MobileUpdateCheckResult,
  opts: {
    t: (key: MessageKey, params?: Record<string, string | number>) => string;
    onSkip: (version: string) => void;
    mirrorUrl?: string;
  },
) {
  const { t, onSkip, mirrorUrl } = opts;
  const rawNotes = extractReleaseNotes(info.release.body);
  const summary = rawNotes
    ? rawNotes.length > 420
      ? `${rawNotes.slice(0, 420)}…`
      : rawNotes
    : t("updater.noNotes");
  const message = `${t("updater.currentToLatest", {
    current: info.currentVersion,
    latest: info.release.version,
  })}\n\n${summary}`;

  const effectiveMirror = resolveUpdateMirrorUrl(mirrorUrl);
  const hasDirectPackage = Boolean(info.recommendedAsset?.downloadUrl);
  const rawPrimaryUrl = hasDirectPackage
    ? info.recommendedAsset!.downloadUrl
    : info.release.htmlUrl;
  const primaryUrl = hasDirectPackage
    ? applyUpdateMirror(rawPrimaryUrl, effectiveMirror)
    : rawPrimaryUrl;
  const primaryLabel = hasDirectPackage
    ? Platform.OS === "ios"
      ? t("updater.mobileDownloadIpa")
      : t("updater.mobileDownloadApk")
    : t("updater.openRelease");

  Alert.alert(
    t("updater.availableTitle", { version: info.release.version }),
    message,
    [
      {
        text: t("updater.skipVersion"),
        style: "destructive",
        onPress: () => onSkip(info.release.version),
      },
      {
        text: t("updater.later"),
        style: "cancel",
      },
      {
        text: primaryLabel,
        onPress: () => {
          void Linking.openURL(primaryUrl).catch(() => {});
        },
      },
    ],
  );
}
