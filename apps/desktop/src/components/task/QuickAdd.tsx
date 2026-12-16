import { useEffect, useMemo, useRef, useState } from "react";
import { useI18n } from "../../hooks/useI18n";
import { useStore } from "../../store/useStore";
import {
  activeLists,
  displayListName,
  todayISO,
  type TaskKind,
} from "@macrohard-todo/core";
import {
  BellIcon,
  CalendarIcon,
  CloseSmallIcon,
  ListLinesIcon,
  PlusIcon,
  StarFilledIcon,
  StarOutlineIcon,
} from "../ui/icons";

export function QuickAdd({
  listId,
  kind = "todo",
  allowKindSwitch = false,
  onKindChange,
  myDay,
  important,
  dueToday,
  defaultDueDate,
  placeholder,
}: {
  listId?: string;
  kind?: TaskKind;
  allowKindSwitch?: boolean;
  onKindChange?: (next: TaskKind) => void;
  myDay?: boolean | string;
  important?: boolean;
  dueToday?: boolean;
  defaultDueDate?: string;
  placeholder?: string;
}) {
  const { locale, t } = useI18n();
  const db = useStore((s) => s.db);
  const addTask = useStore((s) => s.addTask);
  const nonce = useStore((s) => s.quickAddNonce);

  const [value, setValue] = useState("");
  const [editing, setEditing] = useState(false);
  const [pickedListId, setPickedListId] = useState<string | undefined>(undefined);
  const [pickedDueDate, setPickedDueDate] = useState<string>("");
  const [pickedReminder, setPickedReminder] = useState<string>("");
  const [pickedImportant, setPickedImportant] = useState<boolean>(Boolean(important));

  const containerRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLInputElement>(null);

  const lists = useMemo(() => activeLists(db), [db]);

  // 切换视图/默认列表时重置快捷栏临时选择
  useEffect(() => {
    setPickedListId(undefined);
    setPickedDueDate(defaultDueDate ?? (dueToday ? todayISO() : ""));
    setPickedReminder("");
    setPickedImportant(Boolean(important));
  }, [listId, defaultDueDate, dueToday, important]);

  useEffect(() => {
    if (nonce > 0) setEditing(true);
  }, [nonce]);

  useEffect(() => {
    if (!editing) return;
    ref.current?.focus();
    if (nonce > 0) ref.current?.select();
  }, [editing, nonce]);

  const isEvent = kind === "event";
  const effectiveListId = pickedListId ?? listId;

  const resetDraft = () => {
    setValue("");
    setPickedDueDate(defaultDueDate ?? (dueToday ? todayISO() : ""));
    setPickedReminder("");
    setPickedImportant(Boolean(important));
  };

  const submit = () => {
    if (!effectiveListId || !value.trim()) return;
    const date = pickedDueDate || undefined;
    const reminderAt = pickedReminder
      ? Date.parse(pickedReminder) || undefined
      : undefined;
    const id = addTask({
      listId: effectiveListId,
      title: value,
      kind,
      myDay: isEvent ? false : myDay,
      importance: pickedImportant ? "high" : "normal",
      startDate: isEvent ? (date ?? todayISO()) : undefined,
      dueDate: isEvent ? undefined : date,
      reminderAt,
    });
    if (id) {
      resetDraft();
      ref.current?.focus();
    }
  };

  const cancel = () => {
    resetDraft();
    setPickedListId(undefined);
    setEditing(false);
  };

  const labelText = effectiveListId
    ? (placeholder ??
      (isEvent ? t("task.addEventPlaceholder") : t("task.addPlaceholder")))
    : t("quickAdd.noList");

  const kindSwitcher =
    allowKindSwitch && onKindChange ? (
      <div
        className="myday-day-switch"
        role="tablist"
        aria-label={t("task.kind.todo")}
        onMouseDown={(e) => e.preventDefault()}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          role="tab"
          aria-selected={!isEvent}
          className={`myday-day-tab ${!isEvent ? "active" : ""}`}
          onClick={() => onKindChange("todo")}
        >
          {t("task.kind.todo")}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={isEvent}
          className={`myday-day-tab ${isEvent ? "active" : ""}`}
          onClick={() => onKindChange("event")}
        >
          {t("task.kind.event")}
        </button>
      </div>
    ) : null;

  return (
    <div
      ref={containerRef}
      className={`quick-add ${editing ? "editing" : ""}`}
      onBlur={(e) => {
        if (
          containerRef.current &&
          e.relatedTarget instanceof Node &&
          containerRef.current.contains(e.relatedTarget)
        ) {
          return;
        }
        if (!value.trim() && !pickedReminder) {
          setEditing(false);
        }
      }}
    >
      {editing ? (
        <div className="quick-add-expanded">
          <div className="quick-add-editing">
            {isEvent ? (
              <span className="task-event-icon quick-add-event-icon" aria-hidden>
                <CalendarIcon strokeWidth={1.6} />
              </span>
            ) : (
              <span className="checkbox add-task-checkbox" aria-hidden />
            )}
            <input
              ref={ref}
              value={value}
              placeholder={labelText}
              disabled={!effectiveListId}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  submit();
                } else if (e.key === "Escape") {
                  e.stopPropagation();
                  cancel();
                }
              }}
            />
            {kindSwitcher}
          </div>

          <div className="quick-add-toolbar">
            {/* 分类 / 所属列表 */}
            <label className="quick-add-chip" title={t("list.fallback")}>
              <ListLinesIcon size={14} strokeWidth={1.7} />
              <select
                className="quick-add-select"
                value={effectiveListId ?? ""}
                onChange={(e) => setPickedListId(e.target.value)}
                aria-label={t("list.fallback")}
              >
                {lists.map((l) => (
                  <option key={l.id} value={l.id}>
                    {displayListName(l, locale)}
                  </option>
                ))}
              </select>
            </label>

            {/* 截止日期 */}
            <label
              className={`quick-add-chip ${pickedDueDate ? "active" : ""}`}
              title={t("date.dueDate")}
            >
              <CalendarIcon size={14} strokeWidth={1.7} />
              <input
                type="date"
                className="quick-add-date-input"
                value={pickedDueDate}
                onChange={(e) => setPickedDueDate(e.target.value)}
                aria-label={t("date.dueDate")}
              />
              {pickedDueDate ? (
                <button
                  type="button"
                  className="quick-add-clear"
                  onClick={(e) => {
                    e.preventDefault();
                    setPickedDueDate("");
                  }}
                  aria-label={t("common.clear")}
                >
                  <CloseSmallIcon size={12} />
                </button>
              ) : null}
            </label>

            {/* 提醒时间 */}
            <label
              className={`quick-add-chip ${pickedReminder ? "active" : ""}`}
              title={t("date.remindMe")}
            >
              <BellIcon size={14} strokeWidth={1.7} />
              <input
                type="datetime-local"
                className="quick-add-date-input"
                value={pickedReminder}
                onChange={(e) => setPickedReminder(e.target.value)}
                aria-label={t("date.remindMe")}
              />
              {pickedReminder ? (
                <button
                  type="button"
                  className="quick-add-clear"
                  onClick={(e) => {
                    e.preventDefault();
                    setPickedReminder("");
                  }}
                  aria-label={t("common.clear")}
                >
                  <CloseSmallIcon size={12} />
                </button>
              ) : null}
            </label>

            {/* 重要标星 */}
            <button
              type="button"
              className={`quick-add-chip ${pickedImportant ? "active" : ""}`}
              onClick={() => setPickedImportant((prev) => !prev)}
              aria-pressed={pickedImportant}
              title={t("view.important")}
            >
              {pickedImportant ? (
                <StarFilledIcon size={14} />
              ) : (
                <StarOutlineIcon size={14} strokeWidth={1.7} />
              )}
              <span>{t("view.important")}</span>
            </button>

            <span className="spacer" />

            <button
              type="button"
              className="quick-add-submit"
              disabled={!effectiveListId || !value.trim()}
              onClick={submit}
            >
              {t("common.add")}
            </button>
          </div>
        </div>
      ) : (
        <>
          <button
            type="button"
            className="quick-add-trigger"
            disabled={!effectiveListId}
            onClick={() => setEditing(true)}
          >
            <span className="plus">
              <PlusIcon />
            </span>
            <span className="quick-add-label">{labelText}</span>
          </button>
          {kindSwitcher}
        </>
      )}
    </div>
  );
}
