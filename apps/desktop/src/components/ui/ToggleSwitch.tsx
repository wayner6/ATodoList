import { useI18n } from "../../hooks/useI18n";

export function ToggleSwitch({
  checked,
  ariaLabel,
  onChange,
  showText = false,
}: {
  checked: boolean;
  ariaLabel: string;
  onChange: (checked: boolean) => void;
  showText?: boolean;
}) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      className={`toggle-switch ${checked ? "on" : ""}`}
      onClick={() => onChange(!checked)}
    >
      <span className="toggle-track" aria-hidden>
        <span className="toggle-thumb" />
      </span>
      {showText ? (
        <span className="toggle-text">
          {checked ? t("common.onShort") : t("common.offShort")}
        </span>
      ) : null}
    </button>
  );
}
