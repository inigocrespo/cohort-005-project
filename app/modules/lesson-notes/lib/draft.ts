import { MAX_NOTE_LENGTH } from "~/lib/notes";

export type NoteDraftStatus = {
  length: number;
  maxLength: number;
  tooLong: boolean;
  empty: boolean;
  unsaved: boolean;
  canSave: boolean;
};

export function describeDraft(
  draft: string,
  savedBody: string | null
): NoteDraftStatus {
  // The save action trims before it checks, so the limits apply to the trimmed text.
  const trimmedLength = draft.trim().length;
  const tooLong = trimmedLength > MAX_NOTE_LENGTH;
  const empty = trimmedLength === 0;
  const unsaved = draft !== (savedBody ?? "");

  return {
    length: trimmedLength,
    maxLength: MAX_NOTE_LENGTH,
    tooLong,
    empty,
    unsaved,
    canSave: unsaved && !empty && !tooLong,
  };
}
