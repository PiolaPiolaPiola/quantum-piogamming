# Hackathon requirements (Amplify Your Ideas)

Source: AWS Builder Center page for the hackathon. Deadline for projects: 15 January 2027.

## Required submission items
1. **Agent Toolkit proof:** the Amplify skill installed in the AWS Agent Toolkit and used to build the app. Proof: installation screenshot `docs/proof/aws-skill-installed.png` (`aws agent-toolkit add-skill --skill-name aws-amplify`, output `Installed aws-amplify (v3)`, 12/29/2026). Usage evidence: `docs/proof/s0.3-local-status.txt` (`aws amplifygen3 local status`, the Gen 3 local backend with gateway, db and auth healthy). Policy tests on the same local Gen 3 stack: `docs/proof/s0.3-test-policies.clean.txt` (26 of 26 passing; the raw terminal log is kept as `docs/proof/s0.3-test-policies.txt`).
2. **Amplify deployment:** web app on AWS Amplify, on the free tier. URL: `TODO`
3. **Live app:** public URL that works during judging. Apps that are not live do not move on.
4. **GitHub repo:** app code and README. The README must let someone else run the code.
5. **Demo video:** under 3 minutes. Link: `TODO`
6. **Article:** 500+ words. Covers the overview, why it matters, the problem, an "aha" moment, a tip or community resource, what was learned, what would be done differently, and what the app costs to run. Link: `TODO`
7. **Category tag:** one of `#workplace-efficiency`, `#daily-life-enhancement`, `#commercial-potential`, `#social-good`, `#personal-expression`. Choice: `#social-good`.
9. **Public repository with an OSI-approved license:** MIT (`LICENSE`). Status: public as of the commit that adds the license.
10. **Builder Center registration:** owner clicked "+ Join" on the hackathon page. Status: done (owner).
8. **Original work:** not published before.

## Scoring (25% each)
- **Technical innovation and originality:** how fresh the idea is and how creatively it uses Amplify and other AWS services.
- **Craft and execution:** clean responsive UI, error handling, organized repo, README that lets someone run the code.
- **Usefulness and impact:** solves a real problem for a named user.
- **Creativity and storytelling:** the article and demo explain the idea, the build and what was learned.

## Timeline
- Launch: 7 December 2026
- Projects due: 15 January 2027
- Gate 1 (AI + human scoring): week of 18 January
- Gate 2 (human judging): week of 25 January
- Finalist revisions: week of 1 February (one week to refine)
- Gate 3 (human judging): week of 8 February
- Winners announced: week of 22 February

## Notes for this project
- Category candidates: `#personal-expression` or `#social-good` (measurable learning outcomes).
- Keep the Agent Toolkit proof updated from Stage 0. Do not leave it for the end.
- Backend generation: Amplify Gen 3, as decided in D-22. The Agent Toolkit proof must show the skill scaffolding Gen 3 (S0.3).
- The article's "what the app costs to run" needs real numbers. Track them from Stage 3.
