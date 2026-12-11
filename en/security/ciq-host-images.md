
---
title: RLC Pro OS images
applies_to: cloud
---

Every node in Vespa Cloud runs on an Enterprise Linux base, and until now the
base has been AlmaLinux.

As Vespa Cloud updates images and dependencies on a weekly/hourly basis,
we selected a vendor that commits to patch timelines and that
we can contact when something breaks.

We are moving the entire Vespa Cloud machine fleet to RLC Pro, [CIQ](https://ciq.com/)'s
commercially supported build of Rocky Linux. RLC Pro comes with committed
timelines for responding to CVEs and support for OS bugs when something breaks.

For customers, nothing changes. RLC Pro is binary compatible with AlmaLinux,
so it's a drop-in replacement, and we roll it out through our regular
zero-downtime OS upgrade routine.

For more details on how we handle OS images, see our <a
href="host-images.html">host images</a> documentation.
