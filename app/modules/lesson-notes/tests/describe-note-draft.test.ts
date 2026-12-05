import { describe, it, expect } from "vitest";
import { MAX_NOTE_LENGTH } from "~/lib/notes";
import { describeNoteDraft, noteBodySchema } from "../index";

describe("describeNoteDraft", () => {
  it("lets a new note be saved", () => {
    expect(describeNoteDraft("Remember the cursor", null)).toEqual({
      length: 19,
      maxLength: MAX_NOTE_LENGTH,
      tooLong: false,
      unsaved: true,
      canSave: true,
    });
  });

  it("does not offer to save a note that matches the saved one", () => {
    const status = describeNoteDraft("Same text", "Same text");
    expect(status.unsaved).toBe(false);
    expect(status.canSave).toBe(false);
  });

  it("offers to save an edited note", () => {
    const status = describeNoteDraft("Same text, edited", "Same text");
    expect(status.unsaved).toBe(true);
    expect(status.canSave).toBe(true);
  });

  it("treats an empty box with no saved note as unchanged", () => {
    const status = describeNoteDraft("", null);
    expect(status.unsaved).toBe(false);
    expect(status.canSave).toBe(false);
  });

  it("refuses a blank note, even when it differs from the saved one", () => {
    const status = describeNoteDraft("   \n ", "Old note");
    expect(status.unsaved).toBe(true);
    expect(status.canSave).toBe(false);
  });

  it("accepts a note exactly at the limit", () => {
    const status = describeNoteDraft("a".repeat(MAX_NOTE_LENGTH), null);
    expect(status.length).toBe(MAX_NOTE_LENGTH);
    expect(status.tooLong).toBe(false);
    expect(status.canSave).toBe(true);
  });

  it("refuses a note one character over the limit", () => {
    const status = describeNoteDraft("a".repeat(MAX_NOTE_LENGTH + 1), null);
    expect(status.tooLong).toBe(true);
    expect(status.canSave).toBe(false);
  });

  it("ignores surrounding whitespace when checking the limit", () => {
    const status = describeNoteDraft(` ${"a".repeat(MAX_NOTE_LENGTH)}\n`, null);
    expect(status.length).toBe(MAX_NOTE_LENGTH);
    expect(status.tooLong).toBe(false);
    expect(status.canSave).toBe(true);
  });

  it("gives the save action the same verdict as the editor", () => {
    expect(noteBodySchema.safeParse("  Remember  ").data).toBe("Remember");
    expect(noteBodySchema.safeParse(" \n ").success).toBe(false);
    expect(
      noteBodySchema.safeParse("a".repeat(MAX_NOTE_LENGTH + 1)).success
    ).toBe(false);
  });

  it("tells the student why the save action refused a note", () => {
    expect(noteBodySchema.safeParse(" ").error?.issues[0]?.message).toBe(
      "Write something before saving your note."
    );
    expect(
      noteBodySchema.safeParse("a".repeat(MAX_NOTE_LENGTH + 1)).error?.issues[0]
        ?.message
    ).toBe(
      `Your note is over ${MAX_NOTE_LENGTH.toLocaleString("en")} characters, so it was not saved.`
    );
  });
});
