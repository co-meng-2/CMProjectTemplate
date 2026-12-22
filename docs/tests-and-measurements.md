# Tests and measurements

Read before you write, change or run tests, or make a run that measures. Three of its prohibitions are repeated in `C:\CM\Projects\AGENTS.md` "Tests" (a red test is
never edited to pass; a balance or content change never edits a test; a selection of zero tests is a failure); a draft gets no test
(`C:\CM\Projects\AGENTS.md` "Work order for drafts").

## Tests (user 2026-12-14)
- When: a draft gets no test. After the user's confirm: the piece's own invariants and failure path, plus its row in every family contract
  it belongs to. A bug fix: one regression test, named after the symptom, at the lowest layer that reproduces it, in the same commit. A
  change to shared machinery: extend the contract or table that covers it first, then delete the per-instance copies it makes redundant, in
  the same commit. A balance or content change never edits a test; a red test is never edited to pass. A spike, a measurement or a print is
  never a test (a measurement may run before the user's confirm).
- How: one rule, one test, one layer (the class that owns the rule gets the test; a wiring test asserts only that the value arrives). A rule
  shared by a family is one contract test that finds its members by scan, so a new member costs no test code; its table has a guard both
  ways. Assert behaviour or relations with numbers read from the definition or symbol, never a value copied from data, a document or a count
  of content. A loop over "every X" asserts its set is not empty and is fed one bad made-up member, so it is proven to bite. Fixtures are
  built in code; time is stepped, never waited.
- Running: the smallest run that covers the change while working; the project's end-of-task run; the merge gate on the merged result. What
  counts as a pass: "Reporting finished work". A selection of zero tests is a failure. The report says which run was made and why. A skip
  list stays short, each line with its reason and date.

## Measurements (user 2026-12-05)
- Every number from a run states its conditions: the frame rate the run reached (median and worst) where one applies, what else loaded the
  machine (other runs, builds, sessions), the build kind, and what was left out. A run on a busy machine, or one below the rate it should
  reach, is not evidence: run it again on a quiet machine and report which runs were discarded and why. Two variants side by side in one run
  still hold for their difference, not for the absolute numbers.
