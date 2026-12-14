# Bulletproofing Skills Against Rationalization

Part of projects:writing-skills. Use it when the baseline failure is a
discipline failure: the agent knows the rule and skips it under pressure.

## Bulletproofing Skills Against Rationalization

Skills that enforce discipline (like a pre-commit checklist) need to resist rationalization. Agents are smart and will find loopholes when under pressure.

**Scope:** this toolkit is for discipline failures — an agent that knows the rule and skips it under pressure. For wrong-shaped output or omitted elements, prohibition-based bulletproofing backfires; use the forms in Match the Form to the Failure instead.

**Psychology note:** Understanding WHY persuasion techniques work helps you apply them systematically. See persuasion-principles.md in this directory for research foundation (Cialdini, 2021; Meincke et al., 2025) on authority, commitment, scarcity, social proof, and unity principles.

### Close Every Loophole Explicitly

Don't just state the rule - forbid specific workarounds:

<Bad>
```markdown
Skipped the checklist before writing the code? Delete it.
```
</Bad>

<Good>
```markdown
Skipped the checklist before writing the code? Delete it. Start over.

**No exceptions:**
- Don't keep it as "reference"
- Don't "adapt" it while redoing it
- Don't look at it
- Delete means delete
```
</Good>

### Address "Spirit vs Letter" Arguments

Add foundational principle early:

```markdown
**Violating the letter of the rules is violating the spirit of the rules.**
```

This cuts off entire class of "I'm following the spirit" rationalizations.

### Build Rationalization Table

Capture rationalizations from baseline testing (see Testing section below). Every excuse agents make goes in the table:

```markdown
| Excuse | Reality |
|--------|---------|
| "Too simple for the checklist" | Simple code breaks. The checklist takes 30 seconds. |
| "I'll do it after" | A check run after the fact proves nothing. |
| "Doing it after achieves the same goals" | Done after = "what did I build?" Done first = "what should I build?" |
```

### Create Red Flags List

Make it easy for agents to self-check when rationalizing:

```markdown
## Red Flags - STOP and Start Over

- Skipping the checklist before writing the code
- "I already manually tested it"
- "Doing it after achieves the same purpose"
- "It's about spirit not ritual"
- "This is different because..."

**All of these mean: Delete code. Start over following the process.**
```

### Update SDO for Violation Symptoms

Add to description: symptoms of when you're ABOUT to violate the rule:

```yaml
description: use when implementing any feature or bugfix, before writing implementation code
```
