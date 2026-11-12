import { t } from "./i18n";
import { useEffect, useState } from "react";
export default function PeriodInput({
  value,
  min,
  max,
  annual,
  label,
  onCommit,
}: {
  value: string;
  min: string;
  max: string;
  annual: boolean;
  label: string;
  onCommit: (value: string) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [invalid, setInvalid] = useState(false);
  useEffect(() => {
    setDraft(value);
    setInvalid(false);
  }, [value]);
  function commit() {
    const valid = annual
      ? /^\d{4}$/.test(draft)
      : /^\d{4}-\d{2}-\d{2}$/.test(draft) &&
        !Number.isNaN(Date.parse(draft)) &&
        new Date(draft).toISOString().slice(0, 10) === draft;
    if (valid && draft >= min && draft <= max) {
      setInvalid(false);
      onCommit(draft);
    } else {
      setInvalid(true);
      setDraft(value);
    }
  }
  return (
    <>
      <input
        aria-label={label}
        type={annual ? "number" : "date"}
        min={min}
        max={max}
        value={draft}
        aria-invalid={invalid}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
        }}
      />
      {invalid && (
        <small className="input-error">
          {t("Intervallo valido: ")}
          {min} – {max}
        </small>
      )}
    </>
  );
}
