# ParaBank Cypress Test Suite

Automated end-to-end tests for [ParaBank](https://parabank.parasoft.com/parabank/index.htm), Parasoft's open-source demo banking app ([source](https://github.com/parasoft/parabank)).

## Coverage

| # | Spec | Covers |
|---|------|--------|
| 01 | `registration.cy.js` | New user sign-up, required-field validation, duplicate-username rejection. Captures the auto-created primary account id. |
| 02 | `login.cy.js` | Valid login, wrong password, unknown username, logout. |
| 03 | `open-new-account.cy.js` | Opening a SAVINGS and a second CHECKING account; both appear on Accounts Overview. |
| 04 | `fund-transfer.cy.js` | Transfer between accounts with exact balance-delta verification (both source and destination), invalid amount, $0 transfer, self-transfer. |
| 05 | `bill-pay.cy.js` | Paying a bill, balance deduction verification, missing-field validation, mismatched account/verify-account numbers. |
| 06 | `transaction-history.cy.js` | Find Transactions by amount, by date range, transaction detail view, "no results" case. |
| 07 | `account-activity.cy.js` | Opening account details/activity from the Accounts Overview table; graceful handling of a non-existent account id. |
| 08 | `update-contact-info.cy.js` | Updating address/phone, confirming persistence, required-field validation. |
| 09 | `request-loan.cy.js` | Loan application (approved/denied outcome handling), new loan account appears if approved, required-field validation. |
| 10 | `auth-guard-and-session.cy.js` | Unauthenticated access to protected pages redirects to login; session persists across navigation while logged in; logout blocks further access. |

**~30 test cases total** across 10 specs.

## How the specs fit together

Spec `01` registers a brand-new random user, saves credentials to `cypress/fixtures/user.json`, and saves the auto-created primary account id to `cypress/fixtures/accounts.json`. Spec `03` opens two more accounts and adds their ids to the same file. Every later spec reads from these fixtures. **Run the full suite in numeric order** (Cypress's default) on a fresh checkout — don't run a single spec in isolation unless the fixtures already exist from a prior full run.

## Setup

```bash
npm install
```

## Run

Interactive (recommended for a first run — lets you watch it click through the real site):
```bash
npm run cypress:open
```
Choose **E2E Testing** → pick a browser → run specs `01` through `10` in order.

Headless (all specs, CI-style):
```bash
npm run cypress:run
```

Run a single spec (only safe once fixtures already exist from a prior full run):
```bash
npx cypress run --spec "cypress/e2e/05-bill-pay.cy.js"
```

## Notes on accuracy

Selectors here are based on ParaBank's real Spring-MVC form field `name`/`id` attributes, cross-checked against:
- The live `register.htm` and `index.htm` pages (fetched directly).
- The official [parasoft/parabank](https://github.com/parasoft/parabank) source repo and its published REST/SOAP payee/loan schemas.
- Multiple independently published ParaBank automation projects that use the same selector scheme (`customer.firstName`, `payee.accountNumber`, `#accountTable`, `#transferResultAmount`, etc.).

That said, this suite has **not yet been executed against the live site end-to-end** — the sandbox that generated it has no browser and no network route to `parabank.parasoft.com`. Run it locally and treat the first pass as a verification run:
- If a selector doesn't match (e.g. the "Find Transactions" date-picker id, or exact success-message wording), open the failing step in `cypress open`, inspect the real element, and tell me the actual `id`/`name`/text — I'll patch it immediately.
- Cypress auto-captures a screenshot on failure under `cypress/screenshots/`, which is the fastest way to show me what broke.

## About the loan test

`09-request-loan.cy.js` submits a loan with a down payment equal to the requested amount, which strongly favors approval under ParaBank's built-in loan logic, but the app can still return either outcome. The tests handle both `#loanRequestApprovedPanel` and `#loanRequestDeniedPanel` without failing, and only assert on the new-loan-account behavior when approval actually happens.

## Deliberately out of scope

ParaBank is intentionally left un-hardened for teaching purposes (it's used in security-testing tutorials to demonstrate BOLA-style vulnerabilities, for example). This suite sticks to **functional QA** — it doesn't attempt to probe, confirm, or exploit any security weaknesses.
