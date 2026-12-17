# Changelog

## 1.8.0

- Sales: record a Cord POS sale, get a sale and search the sales of a period with their close-out, in version 2 of the Cord node.
- Record a sale asks for a unique key, such as the ticket or order number in the other system. Cord receives it as the `Idempotency-Key` header, so a workflow that runs again returns the sale it already recorded.
- Cord Trigger offers the event for a sale recorded in Cord POS (`sale.created`).
- Products: get the stock of a product, in total and by location, and adjust it (received, shrinkage, count or transfer). Adjusting asks for a unique key, like recording a sale.
- Create and update a product with its barcode and reorder point, start tracking its stock when you create it, and search products by barcode or only the ones to restock.
- Locations: get the active locations of your business. Record a sale takes the location it was made at.

## 1.7.0

- Cord node version 2 works with invoices: create a draft, get, search, issue, send and record a payment received outside Cord.
- Products: create, update, get and search, by exact SKU or by name.
- Quotes: draft the lines of a quote with AI from the text of an order, and resend, approve or reject a quote.
- Workflows: run a published Cord workflow with the "You run it" trigger on quotes or invoices.
- The new operations come from the Cord API v1 itself, so their fields and help match the API reference.

## 1.6.0

- Cord Trigger offers the integration events: an integration disconnected (`integration.disconnected`) and an integration that failed to sync (`integration.sync_failed`).

## 1.5.1

- Code comments, test names and script messages are in English.
- The README has two step-by-step usage examples: creating a client and sending them a quote, and creating a follow-up task when a client approves a quote.
- The node metadata declares node version 2.0, and the documentation links point to the English pages.

## 1.5.0

- Cord Trigger offers the retainer events: a payment charged (`retainer.charged`), a payment not charged (`retainer.charge_failed`) and a retainer canceled (`retainer.canceled`).

## 1.4.0

- Cord node version 2, the default for new nodes: every operation returns the Cord object itself, and Search returns one item per result, with Return All and Limit.
- Search quotes filters by quote number, client ID and status, as the Cord API does. It used to send a parameter the API ignores and returned every quote.
- Mark a quote as paid sends the action the Cord API expects. It failed on every call before.
- Create a task sends the due date as YYYY-MM-DD, so a date picked in n8n is accepted.
- Version 1 keeps its output shape, so existing workflows keep working.

## 1.3.0

- Cord Trigger offers the payment plan milestone event (`quote.milestone_completed`) and the Cord Workflows run events (`workflow_run.succeeded` and `workflow_run.failed`).
- New Cord icon, in light and dark.

## 1.2.0

- Payment terms now include Net 7, Net 15, Net 45 and Net 90 alongside Upfront, Net 30 and Net 60.

## 1.1.0

- Rebuilt on the official n8n node starter: TypeScript, strict lint and n8n Cloud eligibility.
- Light and dark icons, and the Cord node can be used as an AI agent tool.
- Published from GitHub Actions with npm provenance.

## 1.0.0

- First release: Cord Trigger with signed webhooks, and the Cord node for clients, quotes and tasks.
