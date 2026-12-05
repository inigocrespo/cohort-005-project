import { describeDraft, type NoteDraftStatus } from "./lib/draft";

export type { NoteDraftStatus };
export { noteBodySchema } from "./lib/body";

/**
 * What the note editor should show for the text in the box: the character
 * count against the limit, whether it differs from the saved note, and
 * whether Save would be accepted.
 */
export function describeNoteDraft(
  draft: string,
  savedBody: string | null
): NoteDraftStatus {
  return describeDraft(draft, savedBody);
}
