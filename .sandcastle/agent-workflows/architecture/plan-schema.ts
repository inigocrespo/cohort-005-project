import { z } from "zod/v4";
import { ticketSchema } from "../implement-spec/decomposition-schema";

// The plan the architecture run hands back. The file job in
// agent-architecture.yml turns it into issues: one spec labelled
// `agent:architecture`, and its tasks labelled `spec:<N>` in the shape the
// implement-spec queue reads. Nothing it files carries a trigger label.

// A task is a queue ticket that is small: one pull request, one shape. The
// decomposer allows `cross-cutting`; this plan does not, so a task that would
// need it has to be split.
const taskSchema = ticketSchema.extend({
  shape: z
    .enum(["service-module", "route-only", "ui-only", "schema-change"])
    .describe(
      "Where the task's change lands. `service-module`: a rule, calculation or query behind a module's entry point, with its tests. `route-only`: a loader or action, and nothing it calls changes. `ui-only`: components and what they render, no data change. `schema-change`: the schema plus its migration. A task that would touch more than one of these is two tasks."
    ),
  depends_on: z
    .array(z.number().int().min(1))
    .describe(
      "Positions that must be finished first, each lower than this task's own position. Empty means it can be built the moment the queue opens."
    ),
});

const candidateSchema = z.strictObject({
  title: z.string().min(1).describe("The candidate, in one line."),
  files: z
    .array(z.string().min(1))
    .min(1)
    .describe("The files or modules involved."),
  problem: z
    .string()
    .min(1)
    .describe("Why the current architecture causes friction."),
  strength: z
    .enum(["Strong", "Worth exploring", "Speculative"])
    .describe("How strongly you recommend it."),
});

const specSchema = z.strictObject({
  title: z
    .string()
    .min(1)
    .max(100)
    .describe("The spec's issue title. Name the deepened module."),
  problem_statement: z
    .string()
    .min(1)
    .describe(
      "Markdown. The friction today: which modules are shallow, where locality is lost, what the deletion test showed."
    ),
  solution: z
    .string()
    .min(1)
    .describe(
      "Markdown. The deepened module and its interface: what sits behind the seam and what callers see."
    ),
  implementation_decisions: z
    .string()
    .min(1)
    .describe(
      "Markdown. Every decision a human would have been asked during grilling, and the answer you chose."
    ),
  alternatives_considered: z
    .string()
    .min(1)
    .describe(
      "Markdown. The alternatives you rejected for each decision, and why, so a human can overrule you before tagging."
    ),
  testing_decisions: z
    .string()
    .min(1)
    .describe(
      "Markdown. Which tests move to the new interface, which are deleted, which are new."
    ),
  out_of_scope: z
    .string()
    .min(1)
    .describe("Markdown. What this spec leaves alone."),
  adr_conflicts: z
    .string()
    .optional()
    .describe(
      "Markdown. Only when the candidate contradicts an ADR: which one, and why it is worth reopening. Leave it out otherwise."
    ),
  other_candidates: z
    .array(candidateSchema)
    .describe(
      "Every other candidate the exploration found and you did not choose."
    ),
});

export const architecturePlanSchema = z
  .discriminatedUnion("outcome", [
    z.strictObject({
      outcome: z.literal("spec"),
      spec: specSchema,
      tasks: z
        .array(taskSchema)
        .min(1)
        .describe(
          "The tasks, in build order. As many as the change needs, each small. Wide changes go expand → migrate → contract. Any GLOSSARY.md change goes in the first task's `## Done when`."
        ),
    }),
    z.strictObject({
      outcome: z.literal("nothing-new"),
      reason: z
        .string()
        .min(1)
        .describe(
          "Why nothing is filed, naming the open spec that covers each candidate, e.g. `every candidate is covered by #12`."
        ),
    }),
  ])
  .superRefine((plan, context) => {
    if (plan.outcome !== "spec") return;
    const positions = plan.tasks.map((task) => task.position);
    const expected = positions.map((_, i) => i + 1);
    if ([...positions].sort((a, b) => a - b).join() !== expected.join()) {
      context.addIssue({
        code: "custom",
        path: ["tasks"],
        message: `Task positions must be 1 to ${positions.length}, each once.`,
      });
    }
    plan.tasks.forEach((task, i) => {
      for (const dependency of task.depends_on) {
        if (dependency >= task.position || !positions.includes(dependency)) {
          context.addIssue({
            code: "custom",
            path: ["tasks", i, "depends_on"],
            message: `Task ${task.position} depends on ${dependency}, which is not an earlier task in this plan.`,
          });
        }
      }
    });
  })
  .describe("The architecture plan: one spec and its tasks, or nothing new.");

export type ArchitecturePlan = z.infer<typeof architecturePlanSchema>;
export type ArchitectureSpec = z.infer<typeof specSchema>;
