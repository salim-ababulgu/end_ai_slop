# Seed knowledge

This folder contains **curated seed records**, not runtime state and not test output. They are copied into a user's knowledge store only when the user explicitly runs:

```text
slop_knowledge action=seed
```

The seed set is deliberately small (8 records) and every record carries its evidence or source reference:

- typographic reading measurement;
- one formal gesture per screen;
- primitive → semantic → component;
- automated accessibility scans are not conformance;
- focus visible as a first-class state;
- product UI as visual evidence;
- perceived quality vs measured contrast;
- scroll priming before full-page capture.

The `knowledge/records/` directory in a checkout starts empty. The runtime store is the user's; it is never silently overwritten by seeds. Seeds are copied only when missing.

Records that were produced by tests or that describe the test harness itself are not included.
