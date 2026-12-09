import { createContext, useContext } from "react";

/**
 * Where popovers should open when they are inside something that traps focus, such as a bottom sheet.
 * A popover drawn outside the sheet would count as "outside" it: tapping an option would close the sheet
 * and the focus trap would pull focus away from the list. Outside a sheet this is `null` and popovers
 * open at the end of the page as usual.
 */
export const PortalContainerContext = createContext<HTMLElement | null>(null);

export function usePortalContainer(): HTMLElement | null {
  return useContext(PortalContainerContext);
}
