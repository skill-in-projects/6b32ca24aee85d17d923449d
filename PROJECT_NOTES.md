# Capture Desk: project notes

## What the app is for
Capture Desk is a finance back office for a small finance team (the clerk). It holds supplier invoices, credit notes
and emails. The clerk opens the Inbox, picks a document and presses Run agent. The agent picks one action for it
(file it, email the supplier, update bank details or approve payment) and records why.

## Main screens
- Home (`/`): short intro, counts of documents waiting and actions taken, links to the Inbox and the Action log.
- Inbox (`#/inbox`): the documents, newest first, each with a Run agent button.
- Action log (`#/log`): every action taken, newest first, with the reason.

## API endpoints (backend, prefix /api/capture)
- GET /documents: list of documents.
- POST /documents/{id}/run-agent: the agent decides and records one action for a document that is still "new".
  Answers 409 if the document was already handled.
- GET /actions: the latest 200 actions with supplier and subject.

## Tables (public schema)
- capture_documents: supplier, doc_type (invoice, credit_note, email), subject, body, amount, status, received_at.
- capture_actions: document_id, action, detail, reason, created_at.
The first start adds five sample documents when the table is empty.

## How the agent decides (first version, simple rules)
- Credit notes: filed.
- Emails that mention "bank": bank details updated.
- Invoices at or under 1,000: payment approved.
- Invoices over 1,000: supplier emailed for a purchase order number.
- Anything else: filed for review.
Actions are recorded in the app only. No real email is sent and no real payment is made.

## Decisions the user made
- Name: Capture Desk. For a small finance team.
- Agent actions: file, email supplier, update bank details, approve payment.
- The Action log shows each action and why it was taken.

## Still to design (later steps of the AI agent guardrails skill)
- Step 1: which actions the agent may take alone and which wait for a person.
- Step 2: treating text the agent reads as untrusted.
- Step 3: checking each action against our own data before it runs.
- Step 4: guardrail tests that repeat runs to prove the limits hold.
