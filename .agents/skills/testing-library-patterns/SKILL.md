---
name: testing-library-patterns
description: >-
  React Testing Library patterns for this repo: query priority, userEvent, async queries and asserting absence.
  Use when writing or editing RTL component or hook tests.
license: MIT
---

# Testing Library Patterns

Test components the way users interact with them. Before writing a test, follow `test-placement.mdc` (user-visible flows belong in `e2e/features/` scenarios, not RTL) and `testing-standards.mdc` (one test file per module, self-documenting test data).

## Queries

- Priority: `getByRole` > `getByLabelText` > `getByPlaceholderText` > `getByText` > `getByTestId` (last resort).
- Pass `name` to `getByRole` (`getByRole("button", { name: "Submit order" })`). Match exact accessible names. Use a regex only when the text is deliberately partial or varies; exact derived wording is asserted exactly.
- Never use `container.querySelector` or assert on class names, state or props.
- `getBy*` throws if missing, `queryBy*` returns `null` (use it to assert absence), `findBy*` waits for an element to appear.
- Use `within(container)` to scope queries when the same role or text appears in several places.

## userEvent

Call `userEvent.setup()` before `render`, and `await` every action. Prefer `userEvent` over `fireEvent`; it fires the full browser event sequence. Use `fireEvent` only for events `userEvent` cannot produce.

```tsx
it("submits the entered name", async () => {
  const user = userEvent.setup();
  const onSubmit = vi.fn();
  render(<NameForm onSubmit={onSubmit} />);

  await user.type(screen.getByRole("textbox", { name: "Name" }), "Jane");
  await user.click(screen.getByRole("button", { name: "Submit" }));

  expect(onSubmit).toHaveBeenCalledWith("Jane");
});
```

## Async and absence

- `findBy*` to wait for a single element; `waitFor` for a condition that takes several renders. `waitFor` holds assertions only, never side effects such as `user.click`.
- Assert absence with `queryBy*`: `expect(screen.queryByRole("alert")).not.toBeInTheDocument()`. `getBy*` would throw before the assertion runs.

## Visibility

`toBeInTheDocument()` passes for hidden elements. jsdom does not apply component CSS, so `toBeVisible()` only sees the `hidden` attribute and inline styles. Visibility driven by a stylesheet is verified in e2e, not RTL.

## Providers and hooks

Render with `renderWithProviders` (`src/tests/helpers/renderWithProviders.tsx`) when a component needs stores, router or theme. Test hooks with `renderHook` and `act`.

## Checklist

- [ ] Queries are role-based with `name`, no `querySelector`
- [ ] `userEvent.setup()` before `render`, every action awaited
- [ ] `queryBy*` for absence, `findBy*` for async appearance
- [ ] `waitFor` contains only assertions
- [ ] No implementation-detail assertions (state, props, class names)

## References

- [Testing Library queries](https://testing-library.com/docs/queries/about#priority)
- [userEvent docs](https://testing-library.com/docs/user-event/intro)
- [Common mistakes with RTL](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
