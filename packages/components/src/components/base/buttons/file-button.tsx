"use client";

import { FileTrigger } from "react-aria-components";
import { Button, type ButtonProps } from "@period/components/base/buttons/button";

type FileButtonProps = Omit<ButtonProps, "onPress"> & {
  /** The file types the picker offers, as extensions (`.csv`) or MIME types (`application/json`). */
  accept: readonly string[];
  /** The file she chose. It is not called when she closes the picker without one. */
  onSelect: (file: File) => void;
};

/**
 * A `Button` that opens the device's file picker. It looks and works like every other button, so it can be reached with
 * the keyboard and read by a screen reader, and it gives back one file.
 */
export function FileButton({ accept, onSelect, ...props }: FileButtonProps) {
  return (
    <FileTrigger
      acceptedFileTypes={[...accept]}
      onSelect={(files) => {
        const file = files?.[0];
        if (file) onSelect(file);
      }}
    >
      <Button {...props} />
    </FileTrigger>
  );
}
