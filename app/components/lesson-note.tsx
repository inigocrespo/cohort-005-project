import { useState } from "react";
import { useFetcher } from "react-router";
import { Lock } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Textarea } from "~/components/ui/textarea";
import { cn, formatRelativeTime } from "~/lib/utils";
import { describeNoteDraft } from "~/modules/lesson-notes";

export type LessonNoteData = { body: string; updatedAt: string } | null;

export function LessonNote({ note }: { note: LessonNoteData }) {
  const fetcher = useFetcher<{ ok: boolean; error?: string }>();
  const [draft, setDraft] = useState(note?.body ?? "");
  const [submittedDraft, setSubmittedDraft] = useState<string | null>(null);
  const isSaving = fetcher.state !== "idle";
  // A save error describes the text that was sent; editing that text clears it.
  const error = draft === submittedDraft ? fetcher.data?.error : undefined;
  const status = describeNoteDraft(draft, note?.body ?? null);

  return (
    <fetcher.Form
      method="post"
      className="space-y-2"
      onSubmit={() => setSubmittedDraft(draft)}
    >
      <input type="hidden" name="intent" value="save-note" />
      <Textarea
        name="body"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        // The box remounts with the stored note once a save lands, so text
        // typed while saving would be lost.
        readOnly={isSaving}
        rows={6}
        placeholder="Jot down what you want to remember from this lesson..."
        aria-label="Your notes on this lesson"
        className="resize-y"
      />

      <div className="flex items-center gap-3">
        <Button type="submit" size="sm" disabled={isSaving || !status.canSave}>
          {isSaving ? "Saving..." : "Save notes"}
        </Button>

        <NoteSaveState
          error={error}
          unsaved={status.unsaved}
          updatedAt={note?.updatedAt}
        />

        <span
          className={cn(
            "ml-auto text-xs",
            status.tooLong ? "text-destructive" : "text-muted-foreground"
          )}
        >
          {status.length} / {status.maxLength}
        </span>
      </div>

      <p className="flex items-center gap-1 text-xs text-muted-foreground">
        <Lock className="size-3" />
        Private to you. Nobody else, including the instructor, can read your
        notes.
      </p>
    </fetcher.Form>
  );
}

function NoteSaveState({
  error,
  unsaved,
  updatedAt,
}: {
  error: string | undefined;
  unsaved: boolean;
  updatedAt: string | undefined;
}) {
  if (error) return <span className="text-sm text-destructive">{error}</span>;
  if (unsaved && updatedAt) {
    return (
      <span className="text-xs text-muted-foreground">Unsaved changes</span>
    );
  }
  if (!updatedAt) return null;
  return (
    <span suppressHydrationWarning className="text-xs text-muted-foreground">
      Saved {formatRelativeTime(updatedAt)}
    </span>
  );
}
