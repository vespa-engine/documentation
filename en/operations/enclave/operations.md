---
# Copyright Vespa.ai. All rights reserved.
title: Operations and Support for Vespa Cloud Enclave
applies_to: cloud
redirect_from:
- /en/cloud/enclave/operations
---

Vespa Cloud Enclave requires that resources provisioned within the VPC are wholly
managed by the Vespa Cloud orchestration services, and must not be manually
managed by tenant operations. Changing or removing the resources created by the
Configuration Servers will negatively impact your Vespa application and may
prevent Vespa Cloud from properly managing the applications as well as Vespa
engineers from support it.

The network access granted to Vespa Hosts must be in place for the Vespa
application to operate properly. If network access is restricted the Vespa
application might stop working.


## Keep your Terraform modules up to date

Review enclave module releases regularly and apply updates to every account and zone you use.
Major releases can require configuration changes, so read the upgrade instructions before applying them.

For AWS, use the same module release for the account-level enclave module and all its zone modules,
including single-AZ and multi-AZ zones. Updating only the account-level module does not update the
resources managed by the zone modules, such as Amazon S3 buckets for memory dumps.
Follow the [AWS module versioning and upgrade instructions](https://github.com/vespa-cloud/terraform-aws-enclave#versioning).
After updating your version constraints, install the selected releases and review the plan before applying:

```sh
terraform init -upgrade
terraform plan
terraform apply
```

If you use OpenTofu, use `tofu` in place of `terraform`. If accounts or zones are managed from separate
Terraform configurations, update and apply each configuration.
For automated updates, see [using Terraform in automation](https://developer.hashicorp.com/terraform/tutorials/automation/automate-terraform).


## Allow support to inspect an AWS heap dump

To let Vespa Cloud support inspect a heap dump from your AWS enclave, agree on the account and access
window with support. With AWS enclave module v3 or later, add this setting to your existing `enclave`
module block and apply Terraform:

```hcl
support_data_access_allowed_until = "<YYYY-MM-DD>T00:00:00Z"
```

Replace the placeholder with a future UTC deadline. The setting grants read-only access to encrypted
heap dumps and native core dumps in that AWS account's memory-dump buckets, across all its zones.
Vespa Cloud support downloads and decrypts the dumps on a dedicated inspection instance in AWS,
in the same region as the dump. The instance runs in a separate Vespa Cloud account.
Engineers use a browser on their laptops to access the analysis tools while dump files stay on the instance.

- Access is disabled by default. Leaving the setting unset or `null` creates no support-access resources.
- After the deadline, further downloads are denied without another Terraform apply.
- To extend access, set a later deadline and apply. To revoke it early, remove the setting or set it to
  `null`, then apply. Expiry and revocation do not delete copies already downloaded for investigation.

Heap dumps can contain application data; see the
[`memory-dump` redaction setting](../../reference/applications/deployment.html#memory-dump).
For full details, see [granting temporary support access](https://github.com/vespa-cloud/terraform-aws-enclave#granting-temporary-support-access).


## Custom resource tags

Custom tags can be applied to the cloud resources (virtual machines and disks) that Vespa Cloud
provisions inside the tenant's cloud account. Tags are declared in _deployment.xml_ via the
[`<resource-tags>`](../../reference/applications/deployment.html#resource-tags) element and are
commonly used for cost tracking and resource management. This is supported on AWS, Azure, and GCP.


## Quota
Make sure your organization's AWS or GCP quotas are set high enough to support common Vespa Cloud use cases.
A common use case is migrating to new instance types,
and this causes temporary doubled (or more) resource usage in the data migration transition period.
Other use cases with temporary increased resource usage are node replacements.

Best practise is to ensure the quota is 3x of current resource usage, to also cover for capacity expansion.

This is not to be confused with the [Vespa Cloud quota](https://cloud.vespa.ai/en/reference/quota).
