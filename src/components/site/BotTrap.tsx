import { useCallback, useRef, type RefObject } from "react";

/**
 * Captcha-free bot trap for public forms (the server half is
 * trip-service/app/spam_guard.py).
 *
 * - A hidden "honeypot" input that people never see or fill; bots fill every
 *   input they find.
 * - How long the form has been open; bots submit within milliseconds.
 *
 * Usage: `const trap = useBotTrap()`, render `<Honeypot inputRef={trap.ref} />`
 * inside the <form>, spread `...trap.payload()` into the request body and call
 * `trap.restart()` when the form is reset for another submission.
 */
export function useBotTrap() {
  const ref = useRef<HTMLInputElement>(null);
  const startedAt = useRef(Date.now());
  const payload = useCallback(
    () => ({
      website: ref.current?.value || undefined,
      formElapsedMs: Date.now() - startedAt.current,
    }),
    [],
  );
  const restart = useCallback(() => {
    startedAt.current = Date.now();
    if (ref.current) ref.current.value = "";
  }, []);
  return { ref, payload, restart };
}

export function Honeypot({ inputRef }: { inputRef: RefObject<HTMLInputElement | null> }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", top: "auto" }}>
      <label>
        Leave this field empty
        <input
          ref={inputRef}
          type="text"
          name="hp_contact_url"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </label>
    </div>
  );
}
