# Rule documentation template

Use this structure for a migrated TypeSpec rule reference. Follow [Step 7 of the TypeSpec Azure contributor guide](https://github.com/Azure/typespec-azure/blob/main/website/src/content/docs/docs/howtos/contributing/creating-linter-rules.md#step-7-write-documentation) for documentation requirements. Adapt the content to the rule; do not keep empty sections or invent behavior.

## Prepare examples from the sample project

Before writing or revising examples, read the closest relevant published sample and its source in the [TypeSpec Azure sample project](https://github.com/Azure/typespec-azure/tree/main/packages/samples). ARM samples live under `packages/samples/specs/resource-manager`; data-plane samples live under `packages/samples/specs/data-plane`. Read the sample's `main.tsp`, related files, and configuration for the context the snippet relies on. For example, use the [Tracked Resource sample](https://azure.github.io/typespec-azure/docs/samples/resource-manager/resource-types/tracked/) and [source](https://github.com/Azure/typespec-azure/blob/main/packages/samples/specs/resource-manager/resource-types/tracked/main.tsp) for tracked-resource examples, or the [Singleton Resource sample](https://azure.github.io/typespec-azure/docs/samples/resource-manager/resource-types/singleton/) and [source](https://github.com/Azure/typespec-azure/blob/main/packages/samples/specs/resource-manager/resource-types/singleton/main.tsp) for singleton examples.

1. Start the correct example from the sample's recommended authoring pattern: current standard templates, named properties models, and required decorators. Respect legacy/deprecation warnings; a legacy sample or regression fixture is not automatically a recommended pattern. If no matching sample exists, use current package API documentation and focused tests instead, and record that limitation in the working notes.
2. Reduce the sample to the smallest realistic snippet. Explain assumed imports, namespace, versioning, or other omitted context, and retain any declarations needed to reach the rule. Link the relevant sample in the rule docs when it helps readers find the complete project; do not copy the whole sample or its unrelated suppressions.
3. Build the incorrect example from the same context with only the relevant violating change. It must demonstrate the rule-owned diagnostic, not a syntax error, an unrelated compiler failure, or a different rule. If the compiler prevents that violation, explain the existing guarantee instead of inventing an example that cannot reach the rule.
4. Verify the adapted examples with the target rule explicitly enabled, including opt-in rules: the incorrect example emits the stated diagnostic and the correct example does not. Use established documentation tooling or a temporary package-local rule-tester check with the documented context restored; do not add permanent tests that read Markdown across packages. An existing sample's successful compilation does not prove an adapted documentation snippet behaves correctly.

## Documentation structure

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

`## LintDiff Equivalent` is required for Swagger-to-TypeSpec migrations even though migration history is normally omitted from user-facing rule explanations. Keep the entire rule doc focused on user-facing authoring requirements and consequences—**do not include implementation details** (such as internal selection heuristics like checking for a `location` property, resolver APIs, declaration-view mechanics, or rollout status).
