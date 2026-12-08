# Owner direction — URL normalization remains provider-dependent

**Date:** 2026-12-08  
**Question:** `ZD-Q-WEB-003` — exact URL parsing and normalization policy.  
**Owner direction:** Keep exact URL normalization deferred until a production reputation provider is selected and its URL contract can be reviewed.

## Decision

Do not establish a provider-independent ZeroDeck normalization policy now. Preserve the existing HTTP/HTTPS validation and current parser behavior without claiming that its serialization choices are the product's final URL-equivalence policy.

## Reason

The selected provider may define how URL scheme, hostname, internationalized domain names, ports, paths, queries and fragments are interpreted or compared. Choosing these semantics before provider selection could create mismatches or security-sensitive equivalence errors.

## Implementation consequences

- Do not change URL normalization or whitespace behavior as part of Outcome 6.1.
- Keep the existing client/server whitespace difference documented: the UI trims input while the API rejects leading/trailing whitespace.
- When a provider is evaluated, compare its documented contract with the current WHATWG parser/serializer behavior and propose explicit test vectors for Owner review before changing behavior.
- This deferral does not block the consent, HTTP/HTTPS validation, logging-redaction or non-persistence work already implemented.
- No production provider is selected or authorized by this decision.

**Status:** Owner direction recorded; technical policy deferred pending provider selection and contract review.
