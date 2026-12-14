# Private-link schema migration: provisional public coverage report

Snapshot: 2026-12-14T07:41:45.361Z. **Incomplete: not a full-coverage or parity claim.**

Public enablement comparison; [public specs](https://github.com/Azure/azure-rest-api-specs/tree/9996ffa6a62e665a11e5acb40beee696ab46c5b5) `9996ffa6a62e665a11e5acb40beee696ab46c5b5`. [Candidate](https://github.com/Azure/typespec-azure/tree/75144460d19298f951c847d158df4d69e005f20f) `75144460d19298f951c847d158df4d69e005f20f`; core `123e997958ced3b632caa0a4486e306d1487ca82`. TypeSpec build SHA-256 `f7c6bca679f59bbf6b43484e1b2093dc850a2c24894a8a8a2a57c992d441bdab`. [Public evidence ledger](./coverage-evidence.json) contains the provisional input inventory, mappings, findings, input hashes and sanitized receipt summaries.

The tested rule source blob `c7f38bd5e9ed024a3e284509471bfa71c803168c` matches both the tracking issue's public-main and development-release references; dependent packages and runtime versions are not thereby proven identical (see `sourceComparison` in the evidence ledger). [Swagger rule](https://github.com/Azure/azure-openapi-validator/blob/main/packages/rulesets/src/native/legacyRules/PrivateEndpointResourceSchemaValidation.ts); [TypeSpec rule](https://github.com/Azure/typespec-azure/blob/75144460d19298f951c847d158df4d69e005f20f/packages/typespec-azure-resource-manager/src/rules/private-link-resource-schema.ts); [implementation PR](https://github.com/Azure/typespec-azure/pull/6165).

Tracking: [Azure/typespec-azure#6344](https://github.com/Azure/typespec-azure/issues/6344) and [private-link coverage #6354](https://github.com/Azure/typespec-azure/issues/6354). This current-revision candidate inventory is not the historical frozen 487/490-project corpus used by the tracking issue's existing full-report definition; no equivalence has been established.

TypeSpec: development rule explicitly enabled, declaration view, source suppressions retained. Swagger: AutoRest 3.8.0, validator 2.2.4, rulesets 2.2.6; README suppressions not applied. AutoRest core 3.10.9 was observed in three live processes, but its identity was not independently recorded for every execution. Controls passed, but project compatibility is assessed per receipt.

| Scope | Assessed | Failed / unassessed | Target findings |
|---|---:|---:|---:|
| Candidate TypeSpec projects | 513 | 1 failed or HTTP-error; 0 unrun | 4 |
| Swagger candidate documents (540 initial + 228 emitter-inferred) | 768 | 0 failed; 0 unrun | 4 |
| Candidate projects with completed provisional pairs | 499 | 15 not paired | See case tables below |
| Production native-rule replay (not full validator) | 768 | 0 failed or disagreed; 0 unrun | 4 |
| Additional unmapped Swagger replay | 272 | 0 unassessed; all counterparts unknown | 1 |
| Additional version-format Swagger replay | 31 | 0 unassessed; selection and counterparts unknown | 3 |
| Candidate projects paired with replay | 499 | 15 not paired | See replay table below |

Inventory is provisional: 652 tracked entrypoints, 514 ARM candidates, and 138 excluded entrypoints requiring eligibility audit. The candidate heuristic includes 2 data-plane paths (project-0003, project-0346); do not count them as confirmed eligible ARM projects. 1512 versioned Swagger documents had no initial automatic owner; they are not all distinct service gaps. 216 initially unmapped projects have emitter-inferred candidates needing review. 231 candidate projects have no initial mapped document. An additional 31 version-folder documents use formats outside the initial date pattern; 6 have matching GETs. Their version precedence and pairing remain unassessed; full-validator confirmations are listed below. Outside direct version-folder layout, 851 tracked JSON documents have a Swagger 2 marker; 0 have direct paths. Their root eligibility, referenced-path composition and non-JSON counterparts remain unassessed. No old Swagger baseline was reused.
Of the excluded entrypoints, 128 have data-plane paths and 10 do not; this path breakdown does not prove eligibility or exclusion.
A separate same-specs eligibility audit from the [resource-envelope work](https://github.com/MaryGao/lint-migration-skills/blob/d22ed0e7ce84ead10788216ff93f2f7cfe4b5d84/migration-evidence/tasks/resource-envelope-schema-6355/migration.md) labels 498 provisional ARM candidates, 14 unresolved entrypoints and two data-plane exclusions; one of the 498 is the model-only Compute common entrypoint, so the 498 are not all established eligible projects. It also lists nine ARM-config directories without `main.tsp` requiring standalone eligibility review. Its 138 initial exclusions remain unverified. These labels narrow review, not the population to a proven denominator. The later resource-envelope audit is not yet incorporated into this report's denominator.
That work also identified 119 path-bearing Swagger files in README default inputs outside its frozen inventory. Their relationship to this report's selected inputs and their eligibility have not been independently reconciled.

Route-level diagnostic differences are preliminary, not classified: 0 provisionally paired projects have diagnostic mismatches or diagnostics without a path. Emitter-derived pairing is inferred, not proof of API-version or semantic equivalence. Pending or failed sides are **unknown**, never zero. All causes and policy decisions remain unresolved until individual evidence and human review establish them.
Native-rule replay uses the installed production rule and local references but omits AutoRest's full pipeline. 768 replay results were compared to completed full-validator receipts for the same hashed root input; 0 disagreed. Do not equate replay counts with full-validator completion.
The initial Swagger worker was stopped after all candidate documents had assessed receipts from the initial, priority-tail, emitter and retry runs, to avoid duplicating priority-tail work. Its process-level summary is incomplete; this report counts the verified per-document receipts instead. A 10-minute Network timeout was retried successfully with a 30-minute cap; the prior failed attempt is not counted as an assessed run.
An independent explicit AutoRest core 3.10.9 full-validator receipt for Resource Health was checked against the same hashed root input and stdout hash: the native private-link rule was selected and completed, with zero findings, agreeing with this report's `project-0431-001` receipt. This is one cross-check, not proof of the core version used by the other runs; the independent scan remains incomplete. The raw cross-check receipt remains in working storage.
The failed `project-0159` is `specification/awsconnector/shared/main.tsp`: it has no standalone imports or project config and is imported by other AWS Connector entrypoints. Its standalone eligibility requires review; its compilation errors are not counted as rule findings. See [shared source](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/awsconnector/shared/main.tsp) and [example importer](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/awsconnector/CloudFormationStackSet.Management/main.tsp#L9).

## Provisional diagnostic reconciliation

| Scope | Swagger-only | TypeSpec-only | Paired diagnostics |
|---|---:|---:|---:|
| 499 provisional project pairs, grouped by normalized GET route | 0 detected | 0 detected | 4 on each side |
| Additional unmapped or version-format documents | 4 findings with counterpart unknown | Unknown | Not established |

Within the provisional candidate population, the raw Swagger-minus-TypeSpec diagnostic difference is `4 - 4 = 0`. The four apparent pairs below match normalized routes only: API-version, model identity, suppression and semantic equivalence are not established. The four additional Swagger findings are not included in that candidate-pair total and must not be classified as one-sided gaps without counterparts. Missing or unassessed sides are not zero.

| Project | TypeSpec declaration | Swagger document |
|---|---|---|
| Automation | [AutomationAccount.tsp:171](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/automation/resource-manager/Microsoft.Automation/Automation/AutomationAccount.tsp#L171) | [2024-10-23 openapi.json](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/automation/resource-manager/Microsoft.Automation/Automation/stable/2024-10-23/openapi.json) |
| Container Service | [ManagedCluster.tsp:626](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/containerservice/resource-manager/Microsoft.ContainerService/aks/ManagedCluster.tsp#L626) | [2026-09-01 managedClusters.json](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/containerservice/resource-manager/Microsoft.ContainerService/aks/stable/2026-09-01/managedClusters.json) |
| Device Provisioning | [PrivateEndpointConnection.tsp:95](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/deviceprovisioningservices/resource-manager/Microsoft.Devices/DeviceProvisioningServices/PrivateEndpointConnection.tsp#L95) | [2026-11-01 iotdps.json](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/deviceprovisioningservices/resource-manager/Microsoft.Devices/DeviceProvisioningServices/stable/2026-11-01/iotdps.json) |
| IoT Hub | [PrivateEndpointConnection.tsp:104](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/iothub/resource-manager/Microsoft.Devices/IoTHub/PrivateEndpointConnection.tsp#L104) | [2026-11-01 iothub.json](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/iothub/resource-manager/Microsoft.Devices/IoTHub/stable/2026-11-01/iothub.json) |

## TypeSpec diagnostics

| Project | Path | Message | Source |
|---|---|---|---|
| project-0045 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Automation/automationAccounts/{automationAccountName}/privateLinkResources | The private link resource GET response must contain a `value` array with items containing `properties.groupId`, `properties.requiredMembers`, and `properties.requiredZoneNames`. | specification\automation\resource-manager\Microsoft.Automation\Automation\AutomationAccount.tsp:171 |
| project-0205 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.ContainerService/managedClusters/{resourceName}/privateLinkResources | The private link resource GET response must contain a `value` array with items containing `properties.groupId`, `properties.requiredMembers`, and `properties.requiredZoneNames`. | specification\containerservice\resource-manager\Microsoft.ContainerService\aks\ManagedCluster.tsp:626 |
| project-0231 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Devices/provisioningServices/{resourceName}/privateEndpointConnections | The private endpoint connection GET response must contain a `value` array with items containing `properties.privateEndpoint` and `properties.privateLinkServiceConnectionState`. | specification\deviceprovisioningservices\resource-manager\Microsoft.Devices\DeviceProvisioningServices\PrivateEndpointConnection.tsp:95 |
| project-0293 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Devices/iotHubs/{resourceName}/privateEndpointConnections | The private endpoint connection GET response must contain a `value` array with items containing `properties.privateEndpoint` and `properties.privateLinkServiceConnectionState`. | specification\iothub\resource-manager\Microsoft.Devices\IoTHub\PrivateEndpointConnection.tsp:104 |

## Swagger native-rule replay diagnostics

| Projects | Path | Message | Source document |
|---|---|---|---|
| project-0045 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Automation/automationAccounts/{automationAccountName}/privateLinkResources | The private endpoint model "PrivateLinkResourceListResult" schema does not conform to the common type definition. | specification\automation\resource-manager\Microsoft.Automation\Automation\stable\2024-10-23\openapi.json |
| project-0205 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.ContainerService/managedClusters/{resourceName}/privateLinkResources | The private endpoint model "PrivateLinkResourcesListResult" schema does not conform to the common type definition. | specification\containerservice\resource-manager\Microsoft.ContainerService\aks\stable\2026-09-01\managedClusters.json |
| project-0231 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Devices/provisioningServices/{resourceName}/privateEndpointConnections | The private endpoint model "PrivateEndpointConnectionsList" schema does not conform to the common type definition. | specification\deviceprovisioningservices\resource-manager\Microsoft.Devices\DeviceProvisioningServices\stable\2026-11-01\iotdps.json |
| project-0293 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Devices/iotHubs/{resourceName}/privateEndpointConnections | The private endpoint model "" schema does not conform to the common type definition. | specification\iothub\resource-manager\Microsoft.Devices\IoTHub\stable\2026-11-01\iothub.json |

## Unmapped Swagger replay diagnostics

23 additional unmapped candidate documents contain matching GET routes. Findings here cannot be classified as one-sided gaps without verified TypeSpec counterparts.

| Document | Path | Message |
|---|---|---|
| [Azure Active Directory, 2020-03-01](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/azureactivedirectory/resource-manager/Microsoft.Aadiam/AzureActiveDirectory/stable/2020-03-01/privateLinkResources.json) | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/microsoft.aadiam/privateLinkForAzureAd/{policyName}/privateLinkResources | The private endpoint model "PrivateLinkResourceListResult" schema does not conform to the common type definition. |

The full validator also assessed specification\azureactivedirectory\resource-manager\Microsoft.Aadiam\AzureActiveDirectory\stable\2020-03-01\privateLinkResources.json and emitted 1 target finding(s). No TypeSpec source was found under that service directory; a broader counterpart mapping remains unresolved.

## Additional version-format replay diagnostics

These historical private-preview documents are outside the initial version selection; eligibility and counterparts remain unresolved.

| Document | Path | Message |
|---|---|---|
| [MariaDB, 2018-06-01-privatepreview](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/mariadb/resource-manager/Microsoft.DBforMariaDB/preview/2018-06-01-privatepreview/PrivateLinkResources.json) | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.DBforMariaDB/servers/{serverName}/privateLinkResources | The private endpoint model "PrivateLinkResourceListResult" schema does not conform to the common type definition. |
| [MySQL, 2018-06-01-privatepreview](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/mysql/resource-manager/Microsoft.DBforMySQL/legacy/preview/2018-06-01-privatepreview/PrivateLinkResources.json) | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.DBforMySQL/servers/{serverName}/privateLinkResources | The private endpoint model "PrivateLinkResourceListResult" schema does not conform to the common type definition. |
| [PostgreSQL, 2018-06-01-privatepreview](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/postgresql/resource-manager/Microsoft.DBforPostgreSQL/PostgreSql/preview/2018-06-01-privatepreview/PrivateLinkResources.json) | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.DBforPostgreSQL/servers/{serverName}/privateLinkResources | The private endpoint model "PrivateLinkResourceListResult" schema does not conform to the common type definition. |

The full validator also assessed 3 of these version-format documents and emitted 3 target finding(s).

The historical MySQL and PostgreSQL finding paths use `servers`, while the current MySQL FlexibleServers and PostgreSQL TypeSpec server declarations use `flexibleServers`. These are not established equivalent counterparts; further mapping and policy review are needed. See [MySQL server](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/mysql/resource-manager/Microsoft.DBforMySQL/FlexibleServers/Server.tsp#L16) and [PostgreSQL server](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/postgresql/resource-manager/Microsoft.DBforPostgreSQL/PostgreSql/Server.tsp#L1326).

## Diagnostic gap candidates

| Project | Swagger-only normalized paths | TypeSpec-only normalized paths | TypeSpec diagnostics without path |
|---|---|---|---:|
| None detected in completed provisional pairs | — | — | 0 |

## Replay diagnostic gap candidates

| Project | Swagger replay-only normalized paths | TypeSpec-only normalized paths | TypeSpec diagnostics without path |
|---|---|---|---:|
| None detected in completed replay pairs | — | — | 0 |

## Projects without a replay pair

These include shared/base source entrypoints; standalone eligibility and counterparts need review.

| Project | Source | TypeSpec status | Initial Swagger documents |
|---|---|---|---:|
| project-0031 | specification\applicationinsights\resource-manager\Microsoft.Insights\ApplicationInsights\common | assessed | 0 |
| project-0038 | specification\authorization\resource-manager\Microsoft.Authorization\Authorization\Common | assessed | 0 |
| project-0159 | specification\awsconnector\shared | failed | 0 |
| project-0191 | specification\compute\resource-manager\Microsoft.Compute\Compute\common | assessed | 0 |
| project-0225 | specification\dell\resource-manager\Dell.Storage\DellStorage\LiftrBase.Storage | assessed | 0 |
| project-0226 | specification\dell\resource-manager\Dell.Storage\DellStorage\LiftrBase | assessed | 0 |
| project-0247 | specification\edge\resource-manager\Microsoft.Edge\disconnectedOperations\shared | assessed | 0 |
| project-0312 | specification\liftrqumulo\resource-manager\Qumulo.Storage\QumuloStorage\LiftrBase.Storage | assessed | 0 |
| project-0313 | specification\liftrqumulo\resource-manager\Qumulo.Storage\QumuloStorage\LiftrBase | assessed | 0 |
| project-0353 | specification\monitor\resource-manager\Microsoft.Insights\Insights\Common | assessed | 0 |
| project-0392 | specification\policyinsights\resource-manager\Microsoft.PolicyInsights\PolicyInsights\common | assessed | 0 |
| project-0405 | specification\purestorage\resource-manager\PureStorage.Block\PureStorageBlock\LiftrBase.Storage | assessed | 0 |
| project-0406 | specification\purestorage\resource-manager\PureStorage.Block\PureStorageBlock\LiftrBase | assessed | 0 |
| project-0430 | specification\resourcegraph\resource-manager\Microsoft.ResourceGraph\ResourceGraph\common | assessed | 0 |
| project-0452 | specification\security\resource-manager\Microsoft.Security\Security\Common | assessed | 0 |

## Route-selection differences

Distinct provisional paired projects with route differences: 2. Differences may reflect version selection or mapping rather than bugs.

| Project | Side | Route |
|---|---|---|
| project-0179 | TypeSpec only | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Chaos/privateAccesses/{privateAccessName}/privateLinkResources |
| project-0179 | TypeSpec only | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Chaos/privateAccesses/{privateAccessName}/privateEndpointConnections/{privateEndpointConnectionName} |
| project-0179 | TypeSpec only | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Chaos/privateAccesses/{privateAccessName}/privateEndpointConnections |
| project-0279 | TypeSpec only | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.HardwareSecurityModules/paymentHsmClusters/{paymentHsmClusterName}/privateLinkResources |
| project-0279 | TypeSpec only | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.HardwareSecurityModules/paymentHsmClusters/{paymentHsmClusterName}/privateEndpointConnections/{peConnectionName} |
| project-0279 | TypeSpec only | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.HardwareSecurityModules/paymentHsmClusters/{paymentHsmClusterName}/privateEndpointConnections |

Chaos: the private-access and private-endpoint interfaces were removed in the selected `2026-11-01` version, while declaration-view TypeSpec still exposes them. See [privateAccess.tsp](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/chaos/resource-manager/Microsoft.Chaos/Chaos/privateAccess.tsp#L15) and [privateEndpointConnection.tsp](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/chaos/resource-manager/Microsoft.Chaos/Chaos/privateEndpointConnection.tsp#L14); this route difference alone is not a diagnostic bug.

Hardware Security Modules: the payment-HSM cluster and its private-endpoint operations were added in `2025-12-01-preview`, later than the selected stable `2025-03-31` Swagger. Declaration-view TypeSpec includes them. See [PaymentHsmCluster.tsp](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/hardwaresecuritymodules/resource-manager/Microsoft.HardwareSecurityModules/HardwareSecurityModules/PaymentHsmCluster.tsp#L16) and [PaymentHsmClusterPrivateEndpointConnection.tsp](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/hardwaresecuritymodules/resource-manager/Microsoft.HardwareSecurityModules/HardwareSecurityModules/PaymentHsmClusterPrivateEndpointConnection.tsp#L34).

## TypeSpec matching GETs without resolved-resource ownership

Count: 10. These are selection boundaries, not proven diagnostic gaps; inspect response schemas and policy.

| Project | Route | Provider operation | Source |
|---|---|---|---|
| project-0013 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.ApiManagement/aigateways/{aiGatewayName}/privateLinkResources | true | specification\apimanagement\resource-manager\Microsoft.ApiManagement\AIGateway\AIGatewayOperations.tsp:122 |
| project-0015 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.App/containerApps/{containerAppName}/privateLinkResources | false | specification\app\resource-manager\Microsoft.App\ContainerApps\PrivateEndpointConnection.tsp:202 |
| project-0260 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.EventGrid/{parentType}/{parentName}/privateEndpointConnections/{privateEndpointConnectionName} | false | specification\eventgrid\resource-manager\Microsoft.EventGrid\EventGrid\PrivateEndpointConnection.tsp:57 |
| project-0260 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.EventGrid/{parentType}/{parentName}/privateEndpointConnections | true | specification\eventgrid\resource-manager\Microsoft.EventGrid\EventGrid\PrivateEndpointConnection.tsp:125 |
| project-0260 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.EventGrid/{parentType}/{parentName}/privateLinkResources | false | specification\eventgrid\resource-manager\Microsoft.EventGrid\EventGrid\PrivateLinkResource.tsp:93 |
| project-0283 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.HealthDataAIServices/deidServices/{deidServiceName}/privateLinkResources | true | specification\healthdataaiservices\resource-manager\Microsoft.HealthDataAIServices\HealthDataAIServices\main.tsp:155 |
| project-0285 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.HorizonDb/clusters/{clusterName}/privateEndpointConnections/{privateEndpointConnectionName} | false | specification\horizondb\resource-manager\Microsoft.HorizonDb\HorizonDb\private-endpoint-connections.tsp:14 |
| project-0285 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.HorizonDb/clusters/{clusterName}/privateEndpointConnections | false | specification\horizondb\resource-manager\Microsoft.HorizonDb\HorizonDb\private-endpoint-connections.tsp:20 |
| project-0293 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.Devices/iotHubs/{resourceName}/privateLinkResources | false | specification\iothub\resource-manager\Microsoft.Devices\IoTHub\GroupIdInformation.tsp:72 |
| project-0345 | /subscriptions/{subscriptionId}/resourceGroups/{resourceGroupName}/providers/Microsoft.DocumentDB/mongoClusters/{mongoClusterName}/privateLinkResources | true | specification\mongocluster\resource-manager\Microsoft.DocumentDB\MongoCluster\PrivateEndpointConnection.tsp:47 |

Known selection-boundary observations: API Management AI Gateway uses the ARM common private-link model, whose properties include all three fields; Container Apps and IoT Hub also declare all three fields in their list-item properties. Their unowned routes demonstrate incomplete resolver selection, but their compliant responses do not establish a missed warning. See [AI Gateway](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/apimanagement/resource-manager/Microsoft.ApiManagement/AIGateway/AIGateway.tsp#L109), [Container Apps](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/app/resource-manager/Microsoft.App/ContainerApps/models.tsp#L3426), and [IoT Hub](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/iothub/resource-manager/Microsoft.Devices/IoTHub/models.tsp#L3060).

Event Grid's unowned single and collection connection responses declare both checked fields, and its private-link list items declare all three checked fields. These declarations do not establish a missed diagnostic; the resolver-selection boundary still requires policy and paired-response review. See [connection properties](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/eventgrid/resource-manager/Microsoft.EventGrid/EventGrid/models.tsp#L2771), [link properties](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/eventgrid/resource-manager/Microsoft.EventGrid/EventGrid/models.tsp#L4902), and [list response models](https://github.com/Azure/azure-rest-api-specs/blob/9996ffa6a62e665a11e5acb40beee696ab46c5b5/specification/eventgrid/resource-manager/Microsoft.EventGrid/EventGrid/models.tsp#L79).

## Remaining work

- Audit eligibility, emitter-based mappings, Swagger-only documents, input closure and version equivalence; assess compatible explicitly pinned validator receipts from the ongoing independent scans.
- Investigate every one-sided diagnostic and unowned matching route with evidence; run the analyzer blind only for substantiated individual cases and obtain human review.
- Reconcile failures, matching semantics, suppression differences and runtime identity; publish a final report only when its completeness claims are justified.

The [public evidence ledger](./coverage-evidence.json) records per-input identities, mappings, hashes and sanitized results. Raw receipts and logs remain in authorized working storage and are not published; duplicate runs of a document are counted once. Synthetic controls are not included in service totals.

The historical synthetic list-only analyzer control remains pending review: its blind model answer used `implementation_bug` / `typespec_linter`, while the pending reference used `resource_resolution_difference`. Both describe the operation-selection boundary; the taxonomy mismatch is unresolved and neither structural validation nor this report is human approval.
