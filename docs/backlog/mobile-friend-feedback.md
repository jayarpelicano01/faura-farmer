# Mobile friend suggestions

Date logged: 2026-09-17

This folder is for feedback from friends who tested the Faura mobile app, especially the offline APK. These notes are not implementation specs yet. They are product feedback to revisit before planning UX work.

## 1. Empty states need clearer action buttons

A friend tested the offline mobile app with his parents. They had trouble on the Recurring screen because there were no recurring rules yet. The page had a `New` button in the header, but the empty state only showed this message:

> Set up a recurring income or expense. It works offline too.

The issue is that the page explains what the feature does, but it does not clearly show what to tap next. Older users or first time users may not connect the empty state message with the small `New` button at the top.

This likely affects other pages too because several mobile screens use the same pattern: a top header action plus an empty message with no button inside the panel.

Affected screens to review:

- Accounts
- Transactions
- Budgets
- Debts
- Categories
- Recurring
- Reports, but this may need a different treatment because reports depend on accounts and transactions first

Suggested direction:

- Keep the top header action if it still helps experienced users.
- Add a clear action button inside the empty state panel.
- Use direct labels like `+ Add account`, `+ Add transaction`, `+ Add budget`, `+ Add debt`, `+ Add category`, and `+ Set up recurring rule`.
- Make the message and the next action appear together so users do not need to scan the screen.

Priority: high UX value, likely quick to medium effort.

Future implementation idea:

Update the shared `Empty` component so it can accept an optional action label and action handler. Then apply it across mobile screens where an empty state has a natural next action.

## 2. First time users need orientation and simpler term explanations

Another friend said the terms used in the system are confusing. They were not sure what the terms mean, what they should do first, or how to use the app.

This is bigger than changing a few words. The app currently assumes the user already understands finance tracking concepts and the app flow.

Terms that may need simple explanations:

- Account
- Category
- Transaction
- Budget
- Recurring rule
- Debt
- Report
- Sync and offline mode, if the user is using the online version

Suggested direction:

Add a first time walkthrough or orientation flow for new users.

Possible walkthrough flow:

1. Welcome
   - Explain that Faura helps users track money on their phone and can work offline.
2. Accounts
   - Explain that accounts are where money is stored, like cash, GCash, a bank account, or a wallet.
3. Categories
   - Explain that categories describe where money comes from or where it goes, like Salary, Food, Transport, or Bills.
4. Transactions
   - Explain that transactions are income, expenses, and transfers.
5. Budgets
   - Explain that budgets help users set spending limits.
6. Recurring rules
   - Explain that recurring rules are for repeated income or expenses, like rent, allowance, subscriptions, or monthly bills.
7. Debts
   - Explain that debts track money the user owes or money other people owe them.
8. Reports
   - Explain that reports only become useful after the user adds accounts and transactions.
9. Finish
   - Tell the user they can change setup anytime.

Recommended product shape:

- First launch onboarding for new users.
- A `Help` or `Guide` entry in the More screen so users can reopen the explanation later.
- Simple wording inside the app, not finance-heavy labels only.

Priority: high. This affects first time use, older users, and people who are not familiar with finance apps.

Future implementation idea:

Create a guided onboarding flow that appears on first launch or when setup is empty. Also create a reusable guide screen that users can open again from More.
