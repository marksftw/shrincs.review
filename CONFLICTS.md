# Independence and conflicts policy

shrincs.review is an independent review (C6). Independence has two sides: from the SHRINCS authors, and from any
sponsor.

## Sponsorship disclosure

shrincs.review is **sponsored by AnchorWatch as a free, non-commercial public-good resource**. AnchorWatch hosts the
project's GitHub organisation inside its GitHub Enterprise and funds infrastructure. **AnchorWatch holds zero
editorial control, zero dispatch priority and zero verdict privilege.** No funder, sponsor or outside party may change
the order in which tasks are dispatched (REQ-547); priority comes only from policy files changed by
maintainer-approved PRs. Contributors employed or funded by AnchorWatch declare it like any other employer or funder,
and the independence rules below apply to them in full.

## The conflicts register

[governance/conflicts.yaml](governance/conflicts.yaml) lists SHRINCS authors, their affiliates and funders, and the
authors of author-side artifacts under review. Entries come from self-declaration, from conflict-of-interest issue
reports, or from maintainers, each with its source.

People in the register (REQ-204):

- **may** read everything, submit findings (through a short `unsolicited-finding` lease), answer questions, and post a
  clearly labelled **author response** on any finding;
- **may not** count toward any quorum on SHRINCS findings, and **may not** hold a maintainer or badge role that
  decides SHRINCS findings.

## Declarations

Every contributor at T1 or above, every badge holder and every maintainer declares structured `employers` and
`funders` lists (lowercase slugs, `[]` when none) and any ties to SHRINCS authors at sign-in (REQ-205). T2 and above
mirror them in `people/u<id>.md`.

## How independence is enforced

- Nobody reviews, approves, appeals for or votes on their own work (REQ-203).
- Review assignment excludes people who share a declared employer or funder slug with an author, people in the
  conflicts register, people already holding a slot on the object, and people who reviewed that author's work twice
  in the past 30 days (one-way, which also breaks review rings) (REQ-593).
- Review and refutation points are not paid between linked people, and paid reviews are capped at 3 per
  reviewer-author pair per 30 days (REQ-909).
- A review found after merge to break a rule is marked not counted automatically, with a feed entry (REQ-596).

## Reporting a conflict

Use the conflict-of-interest issue form (person, relationship, source). A maintainer records accepted reports in the
register by PR with the reason. False or missing declarations are grounds for suspension (REQ-206).
