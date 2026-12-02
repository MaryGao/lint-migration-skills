# Rule documentation template

Use this structure for a migrated TypeSpec rule reference. Follow [Step 7 of the TypeSpec Azure contributor guide](https://github.com/Azure/typespec-azure/blob/main/website/src/content/docs/docs/howtos/contributing/creating-linter-rules.md#step-7-write-documentation) for documentation requirements. Adapt the content to the rule; do not keep empty sections or invent behavior.

````markdown
<Briefly state the authoring requirement and scope in user terms.>

## Impact

- **Area:** <API, SDK, or other applicable area>

<Explain the user-visible consequence of violating the rule. The area label alone is not an impact explanation.>

## ❌ Incorrect

<Briefly identify the specific violation and any necessary assumptions.>

```tsp
<Minimal realistic example that triggers the rule.>
```

## ✅ Correct

<Briefly explain the recommended fix.>

```tsp
<Minimal realistic example showing the fix.>
```

## Suppression

<State whether suppression is appropriate and why. If an exception is allowed, describe exactly when. A suppression example is optional; include one when it clarifies where to put the directive. Use the full diagnostic code and a concrete justification in any example. Do not imply that ordinary violations should be suppressed.>

## LintDiff Equivalent

<Name and link every original Swagger rule covered by this TypeSpec rule. Keep this mapping concise; do not include implementation details.>
````

`## LintDiff Equivalent` is required for Swagger-to-TypeSpec migrations even though migration history is normally omitted from user-facing rule explanations. Keep the impact explanation focused on consequences for API authors or consumers, not implementation mechanics or rollout status.
