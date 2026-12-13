---
name: autonomous-coding
description: Handle implementation requests, including bug fixes, features, and refactors, through validation, an approved plan, and an implementation, review, and verification loop. Use even when the user only says to fix a problem or build a feature.
---

# Autonomous coding

The main agent manages the task. Delegate implementation, review, and verification to separate subagents. Keep the original problem and approved scope visible throughout the loop.

## Validate the request

Read the repository instructions, relevant source, tests, and linked reports before proposing changes. Inspect the branch and working tree. Record the starting commit, relevant base, and existing user changes so agents can distinguish task edits from earlier work.

- For a bug, reproduce the reported behavior with a focused test or a minimal example. Check expected behavior, root cause, and whether the report applies to the current project. If reproduction fails, report what you tried and what evidence is missing. Do not silently treat an unconfirmed report as a confirmed defect.
- For a feature, identify the user need, evidence of demand, project fit, and existing alternatives. The user's stated need is evidence. Do not invent customer demand or require popularity for every request. Explain unresolved product choices before implementing.
- For a refactor, identify the concrete maintenance problem and the behavior that must stay the same.

If the request is invalid, already solved, or outside the project, explain the evidence and recommend the next step. Do not manufacture an implementation to keep moving.

## Agree on a bounded plan

Present a short plan in the conversation. No spec file is needed unless requested. Include:

- The original problem, evidence, and intended result.
- The implementation approach, affected areas, and explicit non-goals.
- Observable acceptance criteria and the checks that will establish them.
- Relevant compatibility, documentation, Deltrafile, and release requirements.

Wait for explicit user approval before implementing. An already approved plan for the same scope satisfies this step. Ask only about missing decisions that materially affect the result.

Keep this approved brief available in the conversation and every agent handoff. Preserve it when context is compacted. Do not replace the original goal with the latest review finding.

## Assign the work

Give each agent the repository path, repository instructions, approved brief, starting state and diff scope, existing user changes to preserve, and its specific role. Pass relevant evidence and unresolved findings rather than the entire conversation.

Delegated workers perform their assigned role. They do not restart this manager workflow, request approval for the same plan, or spawn another implementation loop.

### Implementation agent

Assign one agent to make the smallest complete change within the approved scope. It owns source edits, regression tests, relevant docs, and release files. It runs focused checks while implementing and reports:

- What changed and how it meets the acceptance criteria.
- Files changed, checks actually run, and their results.
- Remaining concerns or blockers, followed by a request for review.

Only this agent edits task files. Pause its edits before starting review and verification.

### Review and verification agents

Once implementation stops, start these two independent agents in parallel against the same unchanged source state:

- The review agent follows [review-changes](../review-changes/SKILL.md). Review the complete task diff, including new files and relevant earlier branch commits against the task base, rather than only the last correction. Check the original acceptance criteria, correctness, maintainability, docs, and release requirements. Keep the review read-only.
- The verification agent runs the relevant lint, type, test, build, and release checks required by repository instructions and the approved plan. Confirm the original reproduction now passes and relevant behavior still works. Report exact commands, results, and missing evidence. Distinguish source failures from environment problems and unrelated baseline failures. Do not change source or use auto-fix commands during parallel review.

Coordinate check ownership so agents do not duplicate expensive runs or collide through shared build output, ports, or other artifacts. The reviewer may use the verification agent's results and run separate focused checks when needed. Run conflicting checks sequentially. If a required check rewrites source, return it to the implementation agent and start a new review round afterward.

The review is provisional until verification finishes. Send the actual check results to the reviewer for its final release-readiness verdict on that source state.

## Repeat until ready or blocked

The manager reconciles both reports against the approved brief. Confirm each finding against the current code. Send required in-scope fixes and verification gaps to the implementation agent with the original acceptance criteria and supporting evidence.

After corrections, pause edits and run review and verification again. Re-run checks affected by the corrections and any outstanding required checks. Keep unaffected evidence only when it still applies. Any later source edit invalidates the earlier final review.

Finish only when all acceptance criteria are met, required checks support the result, and no required fixes or blocking verification gaps remain. When subagents are available, also require a `Ready to release` verdict from the independent reviewer. A high score alone does not establish readiness. Do not weaken tests, suppress findings, or skip required checks to make the loop pass.

If subagents are unavailable, perform the roles sequentially. Once self-review and verification meet the same criteria, hand off the local work and disclose that the review was a self-review. PRs still require an independent agent review under the [human review policy](../../../CONTRIBUTING.md#reviewing-and-merging-the-pr).

If progress stops, report the blocker and the smallest decision or missing evidence needed. Do not repeat the same failed approach indefinitely. A blocked check stays unresolved until evidence addresses it, even when the cause is environmental.

## Keep the task small

Include changes necessary to solve and verify the approved problem. Report independent bugs, cleanup, and feature ideas separately. Optional review suggestions do not expand the assignment.

If solving the problem requires a material scope change, stop and ask the user to approve a revised plan. Explain any proposed split. Let the user decide whether to create another branch, worktree, ticket, or PR. Do not create those automatically to absorb unrelated work.

Respect explicit user checkpoints and repository review pauses. Autonomous work does not remove them. User approval may cover a complete implementation and review loop, but it does not authorize unrelated units.

## Hand off the result

Summarize the delivered behavior, acceptance evidence, final review verdict, checks, and any remaining limits. Apply [unslop](../unslop/SKILL.md) to written content before delivery.

Leave changes uncommitted and unpushed unless the user explicitly requests those actions. Commit permission does not imply push permission. A request to create or update a PR alone does not authorize either. Local readiness does not authorize publication, merge, or release. Follow the [human review policy](../../../CONTRIBUTING.md#reviewing-and-merging-the-pr) for subsequent PR work.
