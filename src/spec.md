# Specification

## Summary
**Goal:** Ensure BS-formatted dates with day=32 never block imports when Lenient BS Date Mode is enabled, and make lenient mode the default.

**Planned changes:**
- Update BS date parsing/normalization so that, in Lenient BS Date Mode, any BS date with day=32 is always accepted and deterministically normalized to a usable Date value (marked as leniently accepted).
- Adjust validation/reporting so day=32 issues do not create blocking validation items in Lenient mode (warnings allowed).
- Enable Lenient BS Date Mode by default for first-time users/imports (no saved setting).
- Update Help and Validation Report explanatory text to explicitly state that day=32 is accepted in Lenient mode and treated as a warning via normalization.

**User-visible outcome:** Users can import CBS files containing BS dates like “2081/02/32” without blocking “Create Period & Continue” (by default), and will see clear messaging that day=32 is accepted with a warning when Lenient mode is on.
