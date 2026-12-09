import * as fs from "node:fs";
import * as path from "node:path";
import * as sandcastle from "@ai-hero/sandcastle";
import { noSandbox } from "@ai-hero/sandcastle/sandboxes/no-sandbox";
import { claudeAgent, outputDir, writeJson } from "../shared/common";
import { extractionPrompt } from "../shared/extraction-prompt";
import { runWithExtraction } from "../shared/run-with-extraction";
import { architecturePlanSchema } from "./plan-schema";
import { renderSpecBody } from "./spec-body";

// This run reads the code and writes a plan, not issues. The file job in
// agent-architecture.yml creates them.
const result = await runWithExtraction({
  name: "architecture",
  agent: claudeAgent(),
  sandbox: noSandbox(),
  logging: { type: "stdout" },
  promptFile: path.join(import.meta.dirname, "prompt.md"),
  output: sandcastle.Output.object({
    tag: "plan",
    schema: architecturePlanSchema,
  }),
  extractionPrompt: extractionPrompt("plan", architecturePlanSchema),
});

writeJson("plan.json", result.output);
if (result.output.outcome === "spec") {
  fs.writeFileSync(
    path.join(outputDir(), "spec.md"),
    renderSpecBody(result.output.spec)
  );
}
