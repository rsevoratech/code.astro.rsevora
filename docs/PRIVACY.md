# Privacy & DPDP Compliance

How this website and its lead-handling process follow India's **Digital Personal Data Protection Act, 2023** ("the Act") and the **DPDP Rules, 2025** ("the Rules").

> **Timeline.** The Rules were notified in November 2025. The notice, consent, security, breach and rights obligations (Rules 3 and 5–16) take effect **18 months later — around 13 May 2027**. This site already implements them so nothing needs reworking at that date.
>
> **Not legal advice.** This document records how the requirements were interpreted and implemented. Have the [items for legal review](#items-for-legal-review) checked by a qualified professional before launch.

## Contents

- [How the requirements are met](#how-the-requirements-are-met)
- [One-time setup](#one-time-setup)
- [Handling privacy requests](#handling-privacy-requests)
- [Responding to a data breach](#responding-to-a-data-breach)
- [Retention schedule](#retention-schedule)
- [Changing the privacy notice](#changing-the-privacy-notice)
- [Items for legal review](#items-for-legal-review)

## How the requirements are met

| Requirement                                                                                 | Reference               | How it is met                                                                                                    | Where                                                                                                               |
| ------------------------------------------------------------------------------------------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Notice **before** collection, understandable on its own, itemising data and purpose         | Rule 3(a)–(b)           | Short notice above every consent box; full notice with an itemised data/purpose table                            | [`ConsentNotice.astro`](../src/components/forms/ConsentNotice.astro), [`privacy.astro`](../src/pages/privacy.astro) |
| Withdraw consent as easily as it was given                                                  | Rule 3(c)(i), Act §6(4) | Online privacy-request form (consent is given via a web form, so withdrawal is too)                              | [`PrivacyRequestForm.astro`](../src/components/forms/PrivacyRequestForm.astro)                                      |
| Explain how to exercise rights and complain to the Board                                    | Rule 3(c)(ii)–(iii)     | Notice sections 7 and 9                                                                                          | `/privacy`                                                                                                          |
| Consent is free, specific, informed, unconditional, by clear affirmative action             | Act §6(1)               | Unticked, required checkbox naming the purpose; no bundled consent                                               | `ConsentNotice.astro`                                                                                               |
| Ability to prove consent was given                                                          | Act §6(10)              | Each lead stores `consent`, `noticeVersion` and a timestamp; the handler rejects submissions without consent     | [`lead-handler.gs`](../apps-script/lead-handler.gs)                                                                 |
| Collect only what is necessary                                                              | Act §6(1)               | Only name, phone, what they are looking for and a message are required; everything else is optional              | Form components                                                                                                     |
| Children (under 18) need verifiable parental consent                                        | Act §9                  | Consent checkbox affirms the person is 18+; services are aimed at businesses                                     | `ConsentNotice.astro`, notice section 3                                                                             |
| Notice available in English or any Eighth Schedule language                                 | Act §5(3)               | Offered on request in the notice                                                                                 | Notice introduction                                                                                                 |
| Reasonable security safeguards                                                              | Rule 6, Act §8(5)       | HTTPS + HSTS, hash-based CSP, no third-party scripts; Google account with 2-Step Verification and limited access | [`_headers`](../public/_headers), [setup](#one-time-setup)                                                          |
| Keep logs and personal data for one year                                                    | Rule 6(e)               | Enquiries kept 12 months; hosting provider logs                                                                  | [Retention schedule](#retention-schedule)                                                                           |
| Erase data once the purpose is served or consent is withdrawn                               | Act §8(7)               | Daily `purgeExpiredLeads()` deletes old rows **and** notification emails; manual erasure procedure below         | `lead-handler.gs`                                                                                                   |
| Breach: notify affected people without delay; Board initially without delay, detail in 72 h | Rule 7                  | [Breach procedure](#responding-to-a-data-breach); commitment in notice section 8                                 | This document                                                                                                       |
| Publish how to make requests; resolve grievances within ≤ 90 days                           | Rule 14                 | Request form; "Privacy Requests" sheet records a **Respond by** date (30-day target)                             | `lead-handler.gs`, [`privacy.ts`](../src/data/privacy.ts)                                                           |
| Publish contact details of a person who can answer privacy questions                        | Rule 9, Act §8(9)       | Notice section 10                                                                                                | `privacy.ts` → `contact`                                                                                            |
| Processors bound by contract with safeguards                                                | Act §8(2), Rule 6(f)    | Google and hosting provider terms — see legal review                                                             | —                                                                                                                   |

## One-time setup

Do these when the forms go live (alongside [Lead forms](DEPLOYMENT.md#lead-forms--google-apps-script)):

- [ ] Turn on **2-Step Verification** for the Google account that owns the sheet.
- [ ] Keep the sheet **private** — share only with named team members, never "anyone with the link".
- [ ] In Apps Script, run **`setUpRetentionTrigger`** once (select it → _Run_) so expired enquiries are deleted daily.
- [ ] Set `privacy.contact.name` in [`src/data/privacy.ts`](../src/data/privacy.ts) to the person responsible.
- [ ] Do not forward lead emails to personal accounts or download the sheet to personal devices.

## Handling privacy requests

Each request arrives as an email titled **`[Privacy request] …`** and a row in the **Privacy Requests** tab, with a **Respond by** date (30 days; the legal maximum is 90).

1. **Verify identity.** Reply to, or call, the phone/email the person gave — it must match the details on record.
2. **Act on the request:**

   | Request                  | Action                                                                                                                                                                                                                  |
   | ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
   | Withdraw consent / Erase | Delete their rows in **Leads**. In Gmail, search their email and phone, delete those threads and empty them from Trash. Delete the WhatsApp chat if any. Keep only records the law requires (e.g. invoices) and say so. |
   | Access                   | Send a summary of the data held, the purposes, and who processes it (Google, hosting provider, WhatsApp).                                                                                                               |
   | Correct / update         | Update their rows and confirm the change.                                                                                                                                                                               |
   | Nominate                 | Record the nominee's name and contact in **Notes**.                                                                                                                                                                     |
   | Grievance                | Investigate and reply with what was done.                                                                                                                                                                               |

3. **Reply** to the person, then set **Status** to `Closed` and fill **Resolved on**.

## Responding to a data breach

A breach is any unauthorised access to, or loss of, personal data — for example a compromised Google account, the sheet shared publicly by mistake, or a lost device with exported leads.

1. **Contain** — change the password, sign out other sessions, fix sharing, revoke access.
2. **Notify each affected person without delay** (by phone or email) with: what happened and when, likely consequences, what you are doing about it, what they can do, and who to contact.
3. **Notify the Data Protection Board without delay** with the nature, extent, timing, location and likely impact.
4. **Within 72 hours**, send the Board a detailed report: updated facts, cause, mitigation, findings on who caused it, steps to prevent recurrence, and the notices sent to affected people.
5. **Record** every step and date.

## Retention schedule

| Data                                       | Kept for                                          | How it is deleted                          |
| ------------------------------------------ | ------------------------------------------------- | ------------------------------------------ |
| Enquiries (Leads tab + notification email) | 12 months from receipt                            | Automatically, daily (`purgeExpiredLeads`) |
| Leads marked `Client`                      | Move to client records; kept per contract/tax law | Manually, per your accounting retention    |
| Privacy requests                           | Until resolved, then as evidence of compliance    | Manually; review yearly                    |
| Website hosting logs                       | Up to 1 year                                      | Hosting provider                           |

To change the period, update **both** `retentionMonths` in [`privacy.ts`](../src/data/privacy.ts) and `RETENTION_DAYS` in [`lead-handler.gs`](../apps-script/lead-handler.gs).

## Changing the privacy notice

1. Edit [`src/pages/privacy.astro`](../src/pages/privacy.astro) (and the short notice in `ConsentNotice.astro` if needed).
2. Update `noticeVersion` and `lastUpdated` in [`src/data/privacy.ts`](../src/data/privacy.ts). New leads will record the new version.
3. If the change affects how **existing** data is used, ask those people for consent again.

## Items for legal review

- [ ] Overall wording of the privacy notice and the short form notice.
- [ ] **Board complaint channel** — replace the general MeitY link with the Board's official complaint portal once it is officially published.
- [ ] Interaction between erasure requests and the one-year minimum retention of personal data and logs (Rule 6(e), Rule 8(3)).
- [ ] Retention period for client records under GST and income-tax law.
- [ ] Data-processor terms: whether a consumer Google account suffices or Google Workspace (with its data processing terms) should be used.
- [ ] Cross-border processing by Google, hosting provider and WhatsApp — check against any country restrictions notified under Act §16.
- [ ] How translations of the notice into scheduled languages will be provided on request (Act §5(3)).
