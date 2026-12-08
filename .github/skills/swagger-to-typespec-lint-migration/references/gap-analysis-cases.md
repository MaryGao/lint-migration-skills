# Gap-analysis case patterns

Use these patterns in both implementation and enablement. They are investigation guides, not automatic classifications. Link actual case evidence from the report; add a reusable example only when its conclusion is evidence-backed and its source is safe to share here. Keep private cases and links in the private repository, not in this public skill.

## Using the case set

Use the [shared public case set](https://github.com/MaryGao/lint-migration-skills/tree/main/cases) for implementation and both public and private enablement. Consult relevant cases for what to check and which plausible explanations to rule out. A draft reference is not an approved answer, and even an approved historical case does not classify a new finding without evidence. Keep reference answers out of blind evaluation inputs.

Private enablement can read the public corpus at a pinned revision and use its own authorized private cases alongside it. Keep the public corpus read-only in this workflow. Capture approved private cases into the private corpus only; never send private inputs to the public Copilot adapter or copy private evidence, results, or approvals back to the public repository.

## Collection GETs modeled as parent actions

For a Swagger-only collection finding, check whether the corresponding TypeSpec operation is a registered child LIST or a GET action on the parent. Resolve both the child resource and the action, inspect their exact paths and response item models, and check the published Bicep resource index and reference. Do not infer the child from a route or assume every collection-shaped action lists resources.

The [Storage pilot](https://github.com/MaryGao/typespec-azure-paging/blob/migration-evidence/collection-schema-6036-draft/migration-evidence/tasks/collection-schema-6036/storage-pilot.md) shows three child collections where Swagger reports different LIST and GET response models, but the TypeSpec operation is registered as a parent action rather than a child LIST. This matches the mechanism tracked in [#5886](https://github.com/Azure/typespec-azure/issues/5886); the appropriate rule treatment remains open. Version-specific correspondence was not established in that pilot. A known issue explains the observed mechanism, not whether the Swagger warning or API design is correct.

## Version-aware linting

1. **Verify the cause.** Identify the exact API versions and compare the version-specific Swagger contract with the unprojected TypeSpec declarations. Use matching emitted or projected evidence and relevant metadata such as `@added` and `@removed` to show how the version changes the lint outcome. A one-sided diagnostic or version mismatch alone is not enough; leave uncertain cases unresolved.
2. **Classify and link.** If the case matches [Azure/typespec-azure#5875](https://github.com/Azure/typespec-azure/issues/5875), classify it as **Known issue: version-aware linting** in the diagnostic-differences table. Link the issue and the detailed case evidence. Keep these cases separate from new migration-rule gaps and false positives, and retain their observed counts in the reconciliation.
3. **Record shareable cases.** For public, shareable evidence, post one comment for the migration rule group on the known issue, or update an existing comment for the same cases. Include the Swagger and TypeSpec rule IDs, the migration PR, and per-case service, operation or model, affected API versions, expected and observed diagnostics, and direct evidence links. Verify the comment and record its permalink. Never post private case details or links publicly; retain them in the private evidence instead.

## Is a GET response an ARM resource?

For each Swagger GET diagnostic involving a model that could be a resource, gather evidence in this order. A resource-shaped URL is only a candidate, not a classification.

1. **Resolve the operation and response.** Record the exact GET path, operation ID, success status, media type, response schema, and schema references. Follow `$ref`, `allOf`, and relevant inherited definitions. Capture examples or the service's sample response when available.
2. **Derive the route candidate.** Split the path into provider namespace and type/name pairs after `/providers/{namespace}`. For nested resources, retain the ordered child-type segments; distinguish the `{name}` placeholders from type segments. Record the fully qualified candidate type and path pattern. Do not treat action, `current`, `usages`, or other operation/status endpoints as resource types solely because they contain `providers` or return an object.
3. **Check response identity.** Compare documented `id`, `type`, and `name` with the candidate route and resource hierarchy. Inspect example values, not just property declarations. A response returning its parent's ID, lacking a matching resource `type`, or representing an operation result is evidence against an independently addressable resource; note contrary evidence too. Model names are clues only.
4. **Check TypeSpec registration and intent.** Follow the response model and operation in TypeSpec. Verify registration through the library's ARM resource mechanism and whether the operation is a lifecycle/list operation or an action/read-only status operation. Do not infer registration from model shape or route string.
5. **Cross-check Bicep references.** Search the Microsoft Learn Bicep resource reference for the exact provider namespace and route-derived type, including the provider's `allversions` index and nested-resource entries. Record the page/index and lookup result. A matching entry supports a published deployable resource reference; a missing entry does not prove that the response is not a resource.
6. **Write a bounded conclusion.** Consider operation, route, response identity/example, TypeSpec registration, and any Bicep cross-check together. Link the Swagger operation/schema and GET path, TypeSpec definition/operation, and Bicep index/page. Distinguish facts from inference and call out missing examples, unresolved type mappings, or unavailable references.
