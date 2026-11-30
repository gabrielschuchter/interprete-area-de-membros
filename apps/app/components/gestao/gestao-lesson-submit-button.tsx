"use client";

import { LoaderCircleIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export const lessonSavePendingEvent = "gestao-lesson-save-pending";

interface GestaoLessonSubmitButtonProperties {
  readonly className: string;
  readonly label: string;
  readonly pendingLabel: string;
  readonly publish?: boolean;
}

// Submits the lesson editor form from outside it (page header, Publicação
// card) and mirrors the form's progress, which it announces with an event.
export const GestaoLessonSubmitButton = ({
  className,
  label,
  pendingLabel,
  publish = false,
}: GestaoLessonSubmitButtonProperties) => {
  const [pending, setPending] = useState(false);
  const clicked = useRef(false);

  useEffect(() => {
    const onPending = (event: Event) => {
      const next = (event as CustomEvent<boolean>).detail === true;
      setPending(next);
      if (!next) {
        clicked.current = false;
      }
    };
    window.addEventListener(lessonSavePendingEvent, onPending);
    return () => window.removeEventListener(lessonSavePendingEvent, onPending);
  }, []);

  const showPendingLabel = pending && clicked.current;

  return (
    <button
      aria-busy={showPendingLabel}
      className={className}
      disabled={pending}
      form="gestao-lesson-form"
      name={publish ? "publishAfterSave" : undefined}
      onClick={() => {
        clicked.current = true;
      }}
      type="submit"
      value={publish ? "1" : undefined}
    >
      {showPendingLabel ? (
        <LoaderCircleIcon aria-hidden="true" className="animate-spin" />
      ) : null}
      {showPendingLabel ? pendingLabel : label}
    </button>
  );
};
