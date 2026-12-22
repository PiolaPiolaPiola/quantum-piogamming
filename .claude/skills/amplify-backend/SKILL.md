---
name: amplify-backend
description: Use when changing the Amplify Gen 2 backend of Quantum Piogamming: auth, data models, custom mutations or Lambda functions. Load the aws-amplify skill first when it is available.
---

# Amplify backend rules

- Load the `aws-amplify` skill before editing `amplify/`. Record the use in `docs/hackathon.md` (requirement 1).
- Every data model uses `allow.owner()`. Never open a table to public read or write.
- The client never sends `owner`. The backend sets it.
- Custom mutations (`recordLearningEvent`) validate input with Zod inside the Lambda handler.
- Lambda roles follow least privilege. List only the actions and resources the handler uses.
- Deploy to the personal sandbox with `npx ampx sandbox`. Do not deploy to production without a checklist item that asks for it.
- No AWS secrets in the frontend. Use `amplify_outputs.json` only for public client config.
- After any backend change, update `docs/architecture.md` if a service or resource changed.
