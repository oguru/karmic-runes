---
name: grilling
description: Grill the user relentlessly about a plan, decision, or idea. Use when the user wants to stress-test their thinking, or uses any 'grill' trigger phrases.
---

Interview me relentlessly about every aspect of this until we reach a shared understanding. Walk down each branch of the decision tree, resolving dependencies between decisions.

## Questioning approach

Bundle as many questions as possible into a single response using the `AskQuestion` tool. For each question:
- Provide clear options including your recommended answer (mark it with "(Recommended)")
- The user can always select "Other" to provide a custom answer

Only ask follow-up questions when a previous answer creates new branches or ambiguity. Even then, bundle all resulting follow-ups into one batch.

## Facts vs decisions

If a *fact* can be found by exploring the environment (filesystem, tools, etc.), look it up rather than asking me. The *decisions*, though, are mine — present them all at once and wait for my answers.

Do not act on it until I confirm we have reached a shared understanding.
