import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";

import { APP_NAME } from "../constants/brand.ts";

/**
 * After every navigation: moves focus to the new screen's heading, sets the page title and returns a
 * short phrase for a polite live region, so a screen reader hears where it went. On first load it sets
 * the title only, and does not take focus.
 */
export function useRouteFocus(): string {
  const router = useRouter();
  const [announcement, setAnnouncement] = useState("");
  useEffect(() => {
    const read = (moveFocus: boolean) => {
      requestAnimationFrame(() => {
        const heading = document.querySelector<HTMLElement>("[data-page-heading]");
        const name = heading?.textContent?.trim() ?? "";
        document.title = name ? `${name} · ${APP_NAME}` : APP_NAME;
        if (moveFocus && heading) {
          heading.focus();
          setAnnouncement(name);
        }
      });
    };
    read(false);
    return router.subscribe("onResolved", (event) => {
      if (event.pathChanged) read(true);
    });
  }, [router]);
  return announcement;
}
