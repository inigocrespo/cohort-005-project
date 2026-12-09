import { describe, expect, it } from "vitest";
import { architecturePlanSchema } from "./plan-schema";
import { renderSpecBody } from "./spec-body";

const spec = {
  title: "Deepen the quiz module",
  problem_statement: "Grading is spread over three shallow modules.",
  solution: "One quiz module owns grading behind `gradeAttempt`.",
  implementation_decisions: "Grading moves behind the seam.",
  alternatives_considered: "Keeping the helpers: rejected, no locality.",
  testing_decisions: "Tests call `gradeAttempt`.",
  out_of_scope: "The quiz editor.",
  other_candidates: [
    {
      title: "Deepen notes",
      files: ["app/modules/notes"],
      problem: "Saving leaks across the seam.",
      strength: "Worth exploring" as const,
    },
  ],
};

const task = (position: number, dependsOn: number[] = []) => ({
  position,
  title: `Task ${position}`,
  body: "## What\n\nA change.\n\n## Done when\n\nIt is done.",
  shape: "service-module" as const,
  depends_on: dependsOn,
});

const plan = (tasks: unknown[]) => ({ outcome: "spec", spec, tasks });

describe("architecturePlanSchema", () => {
  it("accepts a spec with its tasks", () => {
    const result = architecturePlanSchema.safeParse(
      plan([task(1), task(2, [1]), task(3, [1, 2])])
    );
    expect(result.success).toBe(true);
  });

  it("accepts more tasks than the decomposer's queue would", () => {
    const tasks = Array.from({ length: 20 }, (_, i) => task(i + 1));
    expect(architecturePlanSchema.safeParse(plan(tasks)).success).toBe(true);
  });

  it("accepts nothing new, with a reason", () => {
    const result = architecturePlanSchema.safeParse({
      outcome: "nothing-new",
      reason: "Every candidate is covered by #12.",
    });
    expect(result.success).toBe(true);
  });

  it("rejects nothing new without a reason", () => {
    const result = architecturePlanSchema.safeParse({
      outcome: "nothing-new",
      reason: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects a spec with no tasks", () => {
    expect(architecturePlanSchema.safeParse(plan([])).success).toBe(false);
  });

  it("rejects a cross-cutting task", () => {
    const result = architecturePlanSchema.safeParse(
      plan([{ ...task(1), shape: "cross-cutting" }])
    );
    expect(result.success).toBe(false);
  });

  it("rejects a task with no position", () => {
    const { position: _position, ...noPosition } = task(1);
    expect(architecturePlanSchema.safeParse(plan([noPosition])).success).toBe(
      false
    );
  });

  it("rejects positions that skip or repeat", () => {
    expect(
      architecturePlanSchema.safeParse(plan([task(1), task(3)])).success
    ).toBe(false);
    expect(
      architecturePlanSchema.safeParse(plan([task(1), task(1)])).success
    ).toBe(false);
  });

  it("rejects a dependency on a position that does not exist", () => {
    const result = architecturePlanSchema.safeParse(plan([task(1, [7])]));
    expect(result.success).toBe(false);
  });

  it("rejects a dependency on itself or a later task", () => {
    expect(architecturePlanSchema.safeParse(plan([task(1, [1])])).success).toBe(
      false
    );
    expect(
      architecturePlanSchema.safeParse(plan([task(1, [2]), task(2)])).success
    ).toBe(false);
  });
});

describe("renderSpecBody", () => {
  it("writes every section, in order, with the other candidates last", () => {
    const body = renderSpecBody(spec);
    const headings = body.match(/^## .+$/gm);
    expect(headings).toEqual([
      "## Problem Statement",
      "## Solution",
      "## Implementation Decisions",
      "## Alternatives Considered",
      "## Testing Decisions",
      "## Out of Scope",
      "## Other Candidates",
    ]);
    expect(body).toContain(
      "### Deepen notes — Worth exploring\n\n**Files:** `app/modules/notes`\n\nSaving leaks across the seam."
    );
  });

  it("tells the reader how to start the build", () => {
    expect(renderSpecBody(spec)).toContain("`agent:implement-spec`");
  });

  it("adds the ADR conflicts only when there are some", () => {
    const body = renderSpecBody({
      ...spec,
      adr_conflicts: "Contradicts ADR-0002.",
    });
    expect(body).toContain("## ADR Conflicts\n\nContradicts ADR-0002.");
  });

  it("leaves out Other Candidates when there were none", () => {
    expect(renderSpecBody({ ...spec, other_candidates: [] })).not.toContain(
      "## Other Candidates"
    );
  });
});
