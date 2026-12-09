import { cx } from "@period/components/utils/cx";
import type { CSSProperties, ReactNode, RefObject } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

type TooltipProps = {
  /**
   * What it says. When the control inside is named by it (an icon button, an option), pass the control as plain
   * children and the tooltip only repeats the name for the eye. When the control has a name of its own and the tooltip
   * adds to it, pass a function: it receives an id to give the control as `aria-describedby`, and the tooltip becomes
   * its description for a screen reader.
   */
  text: string;
  /**
   * Also open and close it by tapping what is inside, for a picture that only explains itself. Leave it off when the
   * thing inside does something when tapped, such as a button or an option: those show the tooltip for a pointer
   * and for keyboard focus, and a tap just does what the control does.
   */
  tap?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode | ((describedBy: string | undefined) => ReactNode);
};

/**
 * Where the tooltip is drawn: in the dialog or the main part of the page that holds what it explains. Inside a modal sheet
 * the rest of the page is switched off, and a page's content belongs in a landmark, so the page's edge is the last choice.
 */
function home(trigger: HTMLElement | null): HTMLElement {
  return trigger?.closest<HTMLElement>('[role="dialog"], dialog, main') ?? document.body;
}

/** The room kept between a tooltip and the edge of the screen, and the gap that holds the arrow. */
const MARGIN = 8;
const GAP = 8;

/**
 * Puts the tooltip above what it explains, centred on it, or below it when there is no room above, and moves it sideways
 * when its centred position would run off the screen. The arrow is then set to point at the middle of what the
 * tooltip is for, wherever the tooltip ended up. This runs when the tooltip appears, before it is painted.
 */
function place(triggerRef: RefObject<HTMLElement | null>) {
  return (bubble: HTMLSpanElement | null) => {
    const trigger = triggerRef.current;
    if (!bubble || !trigger) return;
    // A tooltip inside a sheet that is moved with a transform is placed from that sheet's corner, not the screen's.
    // Starting from the top left and reading where it landed gives that corner.
    bubble.style.left = "0px";
    bubble.style.top = "0px";
    const origin = bubble.getBoundingClientRect();
    const anchor = trigger.getBoundingClientRect();
    const size = origin;
    const width = document.documentElement.clientWidth;
    const centre = anchor.left + anchor.width / 2;
    const left = Math.min(
      Math.max(centre - size.width / 2, MARGIN),
      Math.max(width - MARGIN - size.width, MARGIN),
    );
    const above = anchor.top - size.height - GAP >= MARGIN;
    const top = above ? anchor.top - size.height - GAP : anchor.bottom + GAP;
    bubble.style.left = `${left - origin.left}px`;
    bubble.style.top = `${top - origin.top}px`;
    const arrow = bubble.querySelector<HTMLElement>('[data-slot="tooltip-arrow"]');
    if (arrow) {
      arrow.style.left = `${centre - left}px`;
      arrow.style.top = above ? "100%" : "0%";
    }
  };
}

/**
 * The one tooltip of the app. It wraps whatever it explains, and shows a small label with an arrow above it (or below,
 * when there is no room), when a
 * mouse is over it, when something inside it has keyboard focus, or (with `tap`) when it is tapped. Escape, a second
 * tap, or a press anywhere else puts it away. When it only repeats the control's name it is hidden from a screen reader, and when it adds to the name it is the
 * control's description.
 */
export function Tooltip({ text, tap = false, className, style, children }: TooltipProps) {
  const rootRef = useRef<HTMLSpanElement>(null);
  /** How the last press arrived, because a mouse has already shown the tooltip by hovering and a tap has not. */
  const lastPointer = useRef("");
  /** The element the tooltip is drawn in while it is open (see `home`), and `null` while it is closed. */
  const [shown, setShown] = useState<HTMLElement | null>(null);
  const show = () => setShown(home(rootRef.current));
  const hide = () => setShown(null);
  const id = useId();
  const describes = typeof children === "function";

  useEffect(() => {
    if (!shown) return undefined;
    const away = (event: PointerEvent) => {
      if (event.target instanceof Node && rootRef.current?.contains(event.target)) return;
      setShown(null);
    };
    const close = () => setShown(null);
    // Escape puts it away wherever the focus is, even when it was opened by the pointer.
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setShown(null);
    };
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", away);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", away);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [shown]);

  return (
    <span
      ref={rootRef}
      role="presentation"
      className={cx("relative", className)}
      style={style}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") show();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") hide();
      }}
      onFocus={(event) => {
        // Only keyboard focus shows it. A tap or a click also focuses a button, and the tap's own click does the work.
        if (event.target.matches(":focus-visible")) show();
      }}
      onBlur={hide}
      onPointerDown={(event) => {
        lastPointer.current = event.pointerType;
      }}
      onClick={() => {
        if (!tap) return;
        // A mouse click leaves the tooltip as the hover made it. A tap or a key press opens and closes it.
        if (lastPointer.current === "mouse" || !shown) show();
        else hide();
        lastPointer.current = "";
      }}
    >
      {typeof children === "function" ? children(shown ? id : undefined) : children}
      {shown &&
        createPortal(
          // The tooltip is drawn on the page itself and not inside what it explains, so its words are never counted
          // as the visible text of a control, and no container can cut it off.
          <span
            ref={place(rootRef)}
            id={describes ? id : undefined}
            role={describes ? "tooltip" : undefined}
            aria-hidden={describes ? undefined : true}
            data-slot="tooltip"
            className="pointer-events-none fixed z-50 w-max max-w-56 rounded-lg bg-[var(--color-fg-primary)] px-2.5 py-1.5 text-center text-xs text-[var(--color-bg-primary)]"
            style={{ left: 0, top: 0 }}
          >
            {text}
            <span
              data-slot="tooltip-arrow"
              className="absolute size-2 bg-[var(--color-fg-primary)]"
              style={{ transform: "translate(-50%, -50%) rotate(45deg)" }}
            />
          </span>,
          shown,
        )}
    </span>
  );
}
