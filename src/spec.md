# Specification

## Summary
**Goal:** Add an offline, operational Follow-up workflow so users can turn high-risk/aging loan insights into actionable daily collection tasks (not just analytics).

**Planned changes:**
- Add a new top-level navigation destination: **Follow-up** (English UI text), available fully offline with no backend/API calls.
- Implement an offline **Follow-up Queue** with filtering by status (New, In Progress, Promised to Pay, Escalated, Closed) and sorting by due date (soonest first) and risk/aging severity (highest first).
- Show follow-up queue item fields: Member Name, Loan ID, Outstanding Principal, Overdue Days, Risk Category (if available), current status, and next due date; allow opening a detail panel/modal to view/edit.
- Add “Add to Follow-up” action in Dashboard **Top Borrowers** rows to create a follow-up item pre-filled with key loan identifiers/metrics; prevent duplicates per Loan ID within the currently loaded period context (or offer to open the existing item).
- Persist follow-up items locally in **IndexedDB** via a new dedicated object store, supporting create/update/list/delete, stable unique IDs, and created/updated timestamps; remain local-only and available across sessions.
- Add a **Follow-up Detail** editor to update status, next action text, due date, notes, add activity log entries (timestamp + note) and display activity history chronologically; include “Mark Closed”.
- Add a static, on-device “Suggested next steps” guidance panel in Follow-up (based on aging severity, non-legal) and update Help with a Follow-up section explaining usage.
- Ensure Follow-up respects existing offline security/locking behavior (not accessible while locked when encryption is enabled) and stores data only in IndexedDB under the existing app database name.

**User-visible outcome:** Users can open a new Follow-up view to manage an offline task queue for risky/aging loans, add items directly from the Dashboard, edit next actions/due dates/status/notes with an activity log, and use basic on-device guidance—without any network dependency.
