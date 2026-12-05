import { z } from "zod";
import { MAX_NOTE_LENGTH } from "~/lib/notes";

/** The one rule for a note's body: the save action and the editor both use it. */
export const noteBodySchema = z
  .string()
  .trim()
  .min(1, "Write something before saving your note.")
  .max(
    MAX_NOTE_LENGTH,
    `Your note is over ${MAX_NOTE_LENGTH.toLocaleString("en")} characters, so it was not saved.`
  );
