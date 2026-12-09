import type { ArchitectureSpec } from "./plan-schema";

// The spec issue's body. The sections are fields in the plan so the agent
// cannot skip one; this puts them back together as Markdown.
export const renderSpecBody = (spec: ArchitectureSpec): string => {
  const sections: [string, string | undefined][] = [
    ["Problem Statement", spec.problem_statement],
    ["Solution", spec.solution],
    ["Implementation Decisions", spec.implementation_decisions],
    ["Alternatives Considered", spec.alternatives_considered],
    ["ADR Conflicts", spec.adr_conflicts],
    ["Testing Decisions", spec.testing_decisions],
    ["Out of Scope", spec.out_of_scope],
    ["Other Candidates", renderCandidates(spec.other_candidates)],
  ];

  return [
    "_Filed by the architecture review. Nothing here is tagged: read it, overrule what you disagree with, then label this spec `agent:implement-spec` to build its tasks._",
    ...sections
      .filter(([, body]) => body?.trim())
      .map(([heading, body]) => `## ${heading}\n\n${body?.trim()}`),
  ].join("\n\n");
};

const renderCandidates = (
  candidates: ArchitectureSpec["other_candidates"]
): string =>
  candidates
    .map(
      (candidate) =>
        `### ${candidate.title} — ${candidate.strength}\n\n**Files:** ${candidate.files.map((file) => `\`${file}\``).join(", ")}\n\n${candidate.problem.trim()}`
    )
    .join("\n\n");
