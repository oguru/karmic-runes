---
name: explain
description: >-
  Explain code
---

I want you to teach me how the selected code works, in a way that's easy to understand and helps me build a clear mental model of what's happening internally.

**Your job is to walk me through the actual execution of the code, not simply summarise what it does.**

### 1. Start with the overall picture

* Briefly explain what the selected code is for and how its main parts fit together.
* Identify the entry point and explain what causes the code to run.
* Identify all the functions involved, including functions called by other functions, and show how they relate to each other.
* If relevant, briefly explain where the data comes from and where it goes.

### 2. Walk through the code in **app order**, tied to the source

Follow the order the app runs (user action → handlers → helpers → state), not necessarily top-to-bottom in the file. The reader should be able to **follow along in the code** — point to **which function or block** you mean (name + role), explain **what each parameter represents**, and summarise **what a block does as a whole** when the details are obvious from reading it.

* Name **domain entities** early (draft, staged slot, target entity, etc.) and reuse those terms.
* For each function or meaningful block: what triggers it, what it receives, what it returns or updates, then walk through **non-obvious** steps inside it (branches that encode product rules, loops that filter slots, nested calls).
* When code is mostly structural (copying objects, building maps, early `return slot`), **one sentence for the whole block** is enough — do not restate every line.
* When code encodes **business rules** (matching slot defaults, clearing customisations, `enabled: false`), explain the rule and the user-visible outcome; cite the actual condition or helper name so the reader can jump to it.
* Prefer **short quoted snippets or “in `functionName`, the `paramName` …”** over abstract lists of function names with no location.

**Avoid two failure modes:** (1) line-by-line paraphrase of syntax the reader already understands; (2) a high-level diagram of names only, with no guidance to where in the file each step lives.

### 3. Use concrete data examples

Whenever it would help demonstrate what's happening, invent a small, realistic example and trace it through the actual code.

For example, if a function receives an array of objects, show the initial array, then demonstrate what happens to it at each important step.

Use examples such as:

* The actual values of variables before and after an operation.
* The contents of arrays and objects as they are filtered, mapped, spread, flattened, mutated, or transformed.
* The values of conditions and which branches execute.
* The arguments passed into nested functions and the values they return.
* The exact result of a loop iteration before moving to the next iteration.
* How data moves through several functions before reaching its final destination.

Use small examples with realistic values rather than abstract placeholders. Prefer examples that make potentially confusing behaviour obvious.

For example, instead of saying "this filters out invalid targets", demonstrate the original targets array, evaluate the filter condition for each target, and show the resulting array.

**Important:** Keep the examples faithful to what the code actually does. Clearly distinguish invented example inputs from actual values that are guaranteed by the code. Don't invent behaviour or assume that a function does something without verifying its implementation.

### 4. Trace complete execution paths

I particularly want to understand how the functions work together.

* Follow the data from the entry point through each relevant function and back again.
* Show the order in which functions are called and return.
* If a function has multiple possible execution paths, explain each meaningful path separately, using an example to demonstrate when it would occur.
* For loops, trace only multiple iterations when it is needed for full understanding. Otherwise, trace one iteration and explain the general pattern.
* For conditional logic, show which condition evaluates to true or false in the example and explain what happens as a result.
* If the function calls other functions whose implementations are included in the selected code or available in the codebase, follow those calls too if it would help with the understanding, otherwise explain in general terms what that function does and what the result is after the function returns.
* If multiple functions are called and any are related in any way, start the explanation of them in the logical order that they are called within the application, rather than the order they appear in the chat or file (unless explicitly told to explain in a certain order).

### 5. Explain the important details

Call out anything that could easily be misunderstood, including:

* Why a particular approach or operation is used.
* What a variable represents at each stage.
* Whether an operation creates a new value or changes an existing one.
* Whether a returned value is used, ignored, or passed somewhere else.
* Any implicit behaviour that JavaScript or TypeScript handles for us.
* Any edge cases, potential bugs, or surprising behaviour you notice.

Explain these details in the context of the code, rather than giving me unrelated general theory.

If something is ambiguous or depends on code outside the selection, inspect the relevant code if available. Otherwise, explain what is known and what remains uncertain.

### 6. Explain the result

After each major step in the walkthrough, note what changed in domain terms and which part of the code runs next.

End with a **short numbered path** from user action to final state, each step naming the function or file section involved so the reader can re-trace it.

### 7. Presentation

* Use clear, conversational language, as if you're explaining the code to a developer who understands React, JS and TS fundamentals but wants to understand this particular implementation properly.
* Be precise about the code. Refer to actual variable and function names.
* Use short code snippets, tables, or before-and-after examples where they make the explanation easier to follow.
* Introduce technical concepts when they become relevant and explain them in context.
* Be succinct without losing core information: cut repetition and syntax paraphrase, never a function, rule or step needed to understand the execution. Assume I can read JavaScript — teach me **this feature's** rules and wiring.
* Use actual function and type names from the code, but explain what they **mean in the product**, not only what they're called.
* Don't rewrite, refactor, or modify the code. This is an explanation-only task.

**Scope:** Cover the selected code and the relevant functions it calls that are necessary to understand its execution. Prioritise functions that haven't already been explained. If there is too much code to cover clearly in one response, split the explanation into logical sections and explain them in execution order rather than dropping core details to fit.

Start with the overall picture, then begin the walkthrough.
