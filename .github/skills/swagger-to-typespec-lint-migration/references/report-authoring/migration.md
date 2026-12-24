# Migration report: `{{TYPESPEC_RULE}}`

## Scope

*If any terminology in this report is unfamiliar, refer to the [shared glossary](GUIDANCE.md#terminology) for definitions.*

- **Swagger rules:** [{{ORIGINAL_RULE_NAMES_AND_CODES}}]({{PINNED_SWAGGER_DOC_URL}}).
- **TypeSpec rule:** [{{TYPESPEC_RULE}}]({{PINNED_TYPESPEC_DOC_URL}}).
- **Implementation PR:** [{{IMPLEMENTATION_OWNER_REPO_NUMBER}}]({{IMPLEMENTATION_PR_URL}})
- **Follow-up Fix PR:** [{{FOLLOW_UP_FIX_OWNER_REPO_NUMBER}}]({{FOLLOW_UP_FIX_PR_URL}}) *(include only if the rule has follow-up fix PRs)*
- **Enablement PR:** {{ENABLEMENT_PR_LINK_OR_EMPTY}}

## Coverage

| Swagger valid grouped findings | TypeSpec valid grouped findings | Percentage | TypeSpec impacted projects | TypeSpec spec files |
| ---: | ---: | ---: | ---: | ---: |
| [{{SWAGGER_VALID_TOTAL_OR_NA}}](#notes) | [{{TYPESPEC_VALID_TOTAL_OR_NA}}](#notes) | [{{PERCENTAGE_OR_NA}}](#notes) | [{{IMPACTED_TYPESPEC_PROJECTS_OR_NA}}](#notes) | [{{IMPACTED_TYPESPEC_FILES_OR_NA}}](#notes) |

## Why diagnostic counts differ

Supporting observations below are grouped by {{GROUPING_KEY}} before validity filtering; they are not the valid Coverage totals. Partial subtotals and functional issue categories can overlap; do not sum the first five rows.

| Comparison | Swagger | TypeSpec | Explanation |
| --- | ---: | ---: | --- |
| Equivalent cases | [{{SWAGGER_EQUIVALENT_VALID_GROUPS_OR_NA}}](#notes) | [{{TYPESPEC_EQUIVALENT_VALID_GROUPS_OR_NA}}](#notes) | {{VERIFIED_MATCHING_BASIS_OR_MISSING_EVIDENCE_AND_SHARED_KEY_LIMIT}}. |
| Swagger False positives | [{{SWAGGER_FP_TOTAL_OR_LABELED_SUBTOTAL_OR_NA}}]({{CASE_EVIDENCE_FILE}}#swagger-only-false-positives) | - | {{LINKED_CONFIRMED_FALSE_POSITIVES_AND_UNADJUDICATED_SCOPE}}. |
| TypeSpec False Positives | - | [{{TYPESPEC_FP_TOTAL_OR_LABELED_SUBTOTAL_OR_NA}}]({{CASE_EVIDENCE_FILE}}#typespec-only-false-positives) | {{LINKED_CONFIRMED_FALSE_POSITIVES_AND_UNADJUDICATED_SCOPE}}. |
| Functional issues | [{{SWAGGER_FUNCTIONAL_GROUPS_OR_NA}}](#one-sided-cases) | [{{TYPESPEC_FUNCTIONAL_GROUPS_OR_NA}}](#one-sided-cases) | {{LINKED_RULE_PLATFORM_AUTHORING_CAUSES_TRACKING_AND_OVERLAPS_NOT_VALIDITY_TOTALS}}. |
| TypeSpec Improvements | - | [{{TYPESPEC_IMPROVEMENT_TOTAL_OR_LABELED_SUBTOTAL_OR_NA}}]({{CASE_EVIDENCE_FILE}}#typespec-only-valid-findings) | {{LINKED_CONFIRMED_ADDITIONAL_COVERAGE_SCOPE_AND_LIMITS}}. |
| Grouped cases (all observations) | [{{ALL_SWAGGER_GROUPS}}]({{CASE_EVIDENCE_FILE}}) | [{{ALL_TYPESPEC_GROUPS}}]({{CASE_EVIDENCE_FILE}}) | {{SUBSTANTIVE_PER_LINTER_GROUPING_EXPLANATION}}; {{SHARED_PLUS_SWAGGER_ONLY_EQUATION}}; {{SHARED_PLUS_TYPESPEC_ONLY_EQUATION}}. |
| Raw diagnostics | [{{RAW_SWAGGER_DIAGNOSTICS}}](#notes) | [{{RAW_TYPESPEC_DIAGNOSTICS}}](#notes) | {{PER_LINTER_OCCURRENCE_MULTIPLICITY_ATTRIBUTION_AND_DEDUPLICATION_POLICY}}. |

Matching grouped totals do not imply individual diagnostics pair, and shared keys do not establish operation-level, path-level, or API-version-level parity.

## One-sided cases

Grouping by {{GROUPING_KEY}} produces **{{SWAGGER_ONLY_GROUPS}} Swagger-only** and **{{TYPESPEC_ONLY_GROUPS}} TypeSpec-only** observed cases alongside **[{{SHARED_KEYS}}]({{CASE_EVIDENCE_FILE}}#shared-cases)** shared keys. These dispositions are not validity totals.

| Disposition | Swagger-only | TypeSpec-only |
| --- | ---: | ---: |
| **Swagger false positive** | **[{{SWAGGER_FP}}]({{CASE_EVIDENCE_FILE}}#swagger-only-false-positives)** | 0 |
| &nbsp;&nbsp;↳ {{SWAGGER_FP_MECHANISM_PLAIN_ENGLISH}} | [{{SWAGGER_FP_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#swagger-only-false-positives) | 0 |
| **TypeSpec false positive** | 0 | **[{{TYPESPEC_FP}}]({{CASE_EVIDENCE_FILE}}#typespec-only-false-positives)** |
| &nbsp;&nbsp;↳ {{TYPESPEC_FP_MECHANISM_PLAIN_ENGLISH}} ([{{ISSUE_OWNER_REPO_NUMBER}}]({{ISSUE_URL}})) | 0 | [{{TYPESPEC_FP_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#typespec-only-false-positives) |
| **TypeSpec rule / resolver issue** | **[{{SWAGGER_RULE_ISSUES}}]({{CASE_EVIDENCE_FILE}}#swagger-only-rule-issues)** | **[{{TYPESPEC_RULE_ISSUES}}]({{CASE_EVIDENCE_FILE}}#typespec-only-rule-issues)** |
| &nbsp;&nbsp;↳ {{RULE_ISSUE_PLAIN_ENGLISH}} ([{{RULE_ISSUE_OWNER_REPO_NUMBER}}]({{RULE_ISSUE_URL}})) | [{{SWAGGER_RULE_ISSUE_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#swagger-only-rule-issues) | [{{TYPESPEC_RULE_ISSUE_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#typespec-only-rule-issues) |
| **TypeSpec platform / policy gap** | **[{{SWAGGER_PLATFORM}}]({{CASE_EVIDENCE_FILE}}#swagger-only-platform-policy-gaps)** | **[{{TYPESPEC_PLATFORM}}]({{CASE_EVIDENCE_FILE}}#typespec-only-platform-policy-gaps)** |
| &nbsp;&nbsp;↳ {{PLATFORM_POLICY_PLAIN_ENGLISH}} ([{{PLATFORM_ISSUE_OWNER_REPO_NUMBER}}]({{PLATFORM_ISSUE_URL}})) | [{{SWAGGER_PLATFORM_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#swagger-only-platform-policy-gaps) | [{{TYPESPEC_PLATFORM_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#typespec-only-platform-policy-gaps) |
| **TypeSpec spec authoring** ([Azure/typespec-azure#6300](https://github.com/Azure/typespec-azure/issues/6300)) | **[{{SWAGGER_AUTHORING}}]({{CASE_EVIDENCE_FILE}}#swagger-only-spec-authoring)** | **[{{TYPESPEC_AUTHORING}}]({{CASE_EVIDENCE_FILE}}#typespec-only-spec-authoring)** |
| &nbsp;&nbsp;↳ {{AUTHORING_PLAIN_ENGLISH}} ([{{AUTHORING_ISSUE_OWNER_REPO_NUMBER}}]({{AUTHORING_ISSUE_URL}})) | [{{SWAGGER_AUTHORING_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#swagger-only-spec-authoring) | [{{TYPESPEC_AUTHORING_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#typespec-only-spec-authoring) |
| **TypeSpec Improvements** | **[{{SWAGGER_VALID_OR_INTENTIONAL}}]({{CASE_EVIDENCE_FILE}}#swagger-only-valid-findings)** | **[{{TYPESPEC_VALID_OR_INTENTIONAL}}]({{CASE_EVIDENCE_FILE}}#typespec-only-valid-findings)** |
| &nbsp;&nbsp;↳ {{IMPROVEMENT_OR_DIFFERENCE_PLAIN_ENGLISH}} | [{{SWAGGER_VALID_OR_INTENTIONAL_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#swagger-only-valid-findings) | [{{TYPESPEC_VALID_OR_INTENTIONAL_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#typespec-only-valid-findings) |
| **Needs investigation** | **[{{SWAGGER_UNCLASSIFIED}}]({{CASE_EVIDENCE_FILE}}#swagger-only-needs-investigation)** | **[{{TYPESPEC_UNCLASSIFIED}}]({{CASE_EVIDENCE_FILE}}#typespec-only-needs-investigation)** |
| &nbsp;&nbsp;↳ {{UNCLASSIFIED_PLAIN_ENGLISH}} | [{{SWAGGER_UNCLASSIFIED_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#swagger-only-needs-investigation) | [{{TYPESPEC_UNCLASSIFIED_SUBTOTAL}}]({{CASE_EVIDENCE_FILE}}#typespec-only-needs-investigation) |
| **Total (unique observed cases)** | **{{SWAGGER_ONLY_GROUPS}}** | **{{TYPESPEC_ONLY_GROUPS}}** |

*Comparison limit (overlapping, not additional cases):* {{VERSION_OR_SCOPE_LIMIT_PLAIN_ENGLISH}}.

## Function-level coverage

| Swagger behavior | TypeSpec outcome and limit |
| --- | --- |
| {{ORIGINAL_RULE_LINK_AND_PLAIN_ENGLISH_BEHAVIOR}} | **{{COVERED_PARTIAL_DIFFERENT_NOT_COVERED}}** — {{PLAIN_ENGLISH_OUTCOME_AND_LIMIT}}. |

## Notes

- **Count basis:** {{GROUP_KEY_VALIDITY_EXCLUSIONS_AND_KNOWN_SUBTOTALS}}.
- **TypeSpec impact and files:** {{IMPACTED_PROJECTS_AND_ASSESSED_FILES_BASIS}}.
- **Percentage:** {{NAMED_METRIC_FRACTION_OR_PLAIN_ENGLISH_REASON_NA}}.
- **Difference:** Swagger minus TypeSpec, using the same complete valid grouped totals as Coverage; {{SIGNED_EQUATION_OR_REASON_NA}}.
- **Raw difference:** Swagger minus TypeSpec: {{RAW_SWAGGER_MINUS_RAW_TYPESPEC_EQUATION}}.
- **Population scope:** {{POPULATION_SELECTION_AND_UNASSESSED_BOUNDARIES}}.
- **Revisions and run policy:** Candidate [{{CANDIDATE_COMMIT}}]({{CANDIDATE_COMMIT_URL}}); specs [{{SPEC_COMMIT}}]({{SPEC_COMMIT_URL}}); {{PLAIN_ENGLISH_RUN_AND_SUPPRESSION_POLICY}}.
- **Evidence:** [Detailed cases]({{CASE_EVIDENCE_FILE}}); [structured report data](data.json).
