import { MAX_NOTE_LENGTH } from "~/lib/notes";
import { noteBodySchema } from "./body";

export type NoteDraftStatus = {
  length: number;
  maxLength: number;
  tooLong: boolean;
  unsaved: boolean;
  canSave: boolean;
};

export function describeDraft(
  draft: string,
  savedBody: string | null
): NoteDraftStatus {
  // The save action trims before it checks, so the count is of the trimmed text.
  const trimmedLength = draft.trim().length;
  const unsaved = draft !== (savedBody ?? "");

  return {
    length: trimmedLength,
    maxLength: MAX_NOTE_LENGTH,
    tooLong: trimmedLength > MAX_NOTE_LENGTH,
    unsaved,
    canSave: unsaved && noteBodySchema.safeParse(draft).success,
  };
}
