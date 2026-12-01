# Rule documentation template

Use this structure for a migrated TypeSpec rule reference. Adapt the content to the rule; do not keep empty sections or invent behavior.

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

<State when suppression is or is not appropriate. If supported and justified, show the exact diagnostic code, placement, and a meaningful reason. Do not imply that ordinary violations should be suppressed.>

## LintDiff Equivalent

<Name and link every original Swagger rule covered by this TypeSpec rule. Keep this mapping concise; do not include implementation details.>
````

`## LintDiff Equivalent` is required for Swagger-to-TypeSpec migrations even though migration history is normally omitted from user-facing rule explanations. Keep the impact explanation focused on consequences for API authors or consumers, not implementation mechanics or rollout status.
