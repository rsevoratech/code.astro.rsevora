/** @OnlyCurrentDoc  Limits Sheets access to the spreadsheet this script is attached to. */

/**
 * Rsevora — website form handler (Google Apps Script web app).
 *
 * - Enquiry form → "Leads" sheet + email notification.
 * - Privacy requests (DPDP Act rights) → "Privacy Requests" sheet + email notification.
 * - purgeExpiredLeads() runs daily and deletes enquiries older than the retention period,
 *   together with their notification emails (DPDP Act, section 8(7)).
 *
 * Setup and operating procedures: docs/DEPLOYMENT.md and docs/PRIVACY.md.
 */

const CONFIG = {
  NOTIFY_EMAIL: 'rsevoratech@gmail.com',
  LEADS_SHEET: 'Leads',
  PRIVACY_SHEET: 'Privacy Requests',
  // Keep in sync with retentionMonths / responseTargetDays in src/data/privacy.ts.
  RETENTION_DAYS: 365,
  PRIVACY_RESPONSE_DAYS: 30,
  // Leads with this status are clients and are kept (move them to your client records).
  KEEP_STATUS: 'Client',
  MAX_FIELD_LENGTH: 2000,
  LEAD_SUBJECT_PREFIX: '[Website lead]',
  PRIVACY_SUBJECT_PREFIX: '[Privacy request]',
  // Used only by the page shown after a no-JavaScript form post. Keep in sync with src/data/site.ts.
  SITE_URL: 'https://rsevora.com',
  WHATSAPP: '918300453204',
};

const LEAD_FIELDS = [
  'formType',
  'name',
  'organisation',
  'phone',
  'email',
  'interest',
  'service',
  'budget',
  'timeline',
  'message',
  'page',
  'consent',
  'noticeVersion',
];
const LEAD_HEADERS = ['Received at', ...LEAD_FIELDS, 'Status'];

const PRIVACY_FIELDS = ['requestType', 'name', 'identifier', 'message'];
const PRIVACY_HEADERS = ['Received at', ...PRIVACY_FIELDS, 'Respond by', 'Status', 'Resolved on', 'Notes'];

/* ---------- Web app entry points ---------- */

function doPost(e) {
  const params = (e && e.parameters) || {};
  const value = (key) => clean((params[key] || []).join(', '));
  // The site's script adds via=fetch and reads JSON. A plain form post (JavaScript off) gets a readable page.
  const respond = value('via') === 'fetch' ? json : page;

  try {
    // Honeypot: real visitors never fill this hidden field.
    if (value('website')) return respond({ ok: true });

    if (value('formType') === 'privacy') return respond(handlePrivacyRequest(value));
    return respond(handleLead(value));
  } catch (error) {
    console.error(error);
    return respond({ ok: false, error: 'Server error' });
  }
}

/** Open the web app URL in a browser to confirm the deployment is live. */
function doGet() {
  return json({ ok: true, service: 'rsevora-leads' });
}

/* ---------- Handlers ---------- */

function handleLead(value) {
  if (!value('name') || !value('phone')) return { ok: false, error: 'Missing required fields' };
  // Consent is mandatory before processing (DPDP Act, section 6).
  if (value('consent') !== 'yes') return { ok: false, error: 'Consent required' };

  const lead = Object.fromEntries(LEAD_FIELDS.map((field) => [field, value(field)]));
  appendRow(CONFIG.LEADS_SHEET, LEAD_HEADERS, [new Date(), ...LEAD_FIELDS.map((field) => lead[field]), 'New']);

  notify(
    `${CONFIG.LEAD_SUBJECT_PREFIX} ${lead.interest || 'Enquiry'} — ${lead.name}${
      lead.organisation ? ` (${lead.organisation})` : ''
    }`,
    LEAD_FIELDS.filter((field) => lead[field]).map((field) => `${field}: ${lead[field]}`),
    lead.email,
  );
  return { ok: true };
}

function handlePrivacyRequest(value) {
  if (!value('requestType') || !value('name') || !value('identifier')) {
    return { ok: false, error: 'Missing required fields' };
  }

  const received = new Date();
  const respondBy = new Date(received.getTime() + CONFIG.PRIVACY_RESPONSE_DAYS * 24 * 60 * 60 * 1000);
  const request = Object.fromEntries(PRIVACY_FIELDS.map((field) => [field, value(field)]));
  appendRow(CONFIG.PRIVACY_SHEET, PRIVACY_HEADERS, [
    received,
    ...PRIVACY_FIELDS.map((field) => request[field]),
    respondBy,
    'Open',
    '',
    '',
  ]);

  notify(
    `${CONFIG.PRIVACY_SUBJECT_PREFIX} ${request.requestType} — ${request.name}`,
    [
      ...PRIVACY_FIELDS.filter((field) => request[field]).map((field) => `${field}: ${request[field]}`),
      '',
      `Respond by: ${respondBy.toDateString()} (legal maximum: 90 days).`,
      'Procedure: docs/PRIVACY.md → "Handling privacy requests".',
    ],
    request.identifier,
  );
  return { ok: true };
}

/* ---------- Retention ---------- */

/**
 * Deletes enquiries older than RETENTION_DAYS (except clients) and trashes their notification emails.
 * Run setUpRetentionTrigger() once to schedule this daily.
 */
function purgeExpiredLeads() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.LEADS_SHEET);
  const cutoff = new Date(Date.now() - CONFIG.RETENTION_DAYS * 24 * 60 * 60 * 1000);
  let deletedRows = 0;

  if (sheet && sheet.getLastRow() > 1) {
    const statusColumn = LEAD_HEADERS.indexOf('Status');
    const rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, LEAD_HEADERS.length).getValues();
    // Delete bottom-up so row numbers stay valid.
    for (let i = rows.length - 1; i >= 0; i--) {
      const received = rows[i][0];
      const status = String(rows[i][statusColumn]).trim();
      if (received instanceof Date && received < cutoff && status !== CONFIG.KEEP_STATUS) {
        sheet.deleteRow(i + 2);
        deletedRows++;
      }
    }
  }

  // Notification emails contain the same personal data, so they follow the same retention period.
  const threads = GmailApp.search(`subject:"${CONFIG.LEAD_SUBJECT_PREFIX}" older_than:${CONFIG.RETENTION_DAYS}d`);
  for (let i = 0; i < threads.length; i += 100) {
    GmailApp.moveThreadsToTrash(threads.slice(i, i + 100));
  }

  console.log(`Retention: deleted ${deletedRows} lead rows and ${threads.length} email threads older than ${cutoff}.`);
}

/** Run once from the Apps Script editor to schedule purgeExpiredLeads() every day at ~3 AM. */
function setUpRetentionTrigger() {
  ScriptApp.getProjectTriggers()
    .filter((trigger) => trigger.getHandlerFunction() === 'purgeExpiredLeads')
    .forEach((trigger) => ScriptApp.deleteTrigger(trigger));
  ScriptApp.newTrigger('purgeExpiredLeads').timeBased().everyDays(1).atHour(3).create();
}

/* ---------- Helpers ---------- */

function appendRow(sheetName, headers, row) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getSheet(sheetName, headers).appendRow(row.map(sheetSafe));
  } finally {
    lock.releaseLock();
  }
}

function getSheet(name, headers) {
  const spreadsheet = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = spreadsheet.getSheetByName(name);
  if (!sheet) {
    sheet = spreadsheet.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function notify(subject, lines, replyTo) {
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyTo || '');
  MailApp.sendEmail({
    to: CONFIG.NOTIFY_EMAIL,
    subject,
    body: `${lines.join('\n')}\n\n— Sent from the website. Records: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`,
    replyTo: isEmail ? replyTo : undefined,
  });
}

/** Trims and limits input. */
function clean(input) {
  return String(input || '')
    .trim()
    .slice(0, CONFIG.MAX_FIELD_LENGTH);
}

/**
 * Neutralises spreadsheet formula injection (values starting with = + - @ would otherwise be executed by Sheets).
 * Applied only when writing to the sheet: Sheets hides the leading ' but notification emails would show it.
 */
function sheetSafe(cell) {
  return typeof cell === 'string' && /^[=+\-@]/.test(cell) ? `'${cell}` : cell;
}

function json(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(ContentService.MimeType.JSON);
}

/** Readable result page for a form posted without JavaScript (the site's script uses json() instead). */
function page(payload) {
  const home = CONFIG.SITE_URL;
  const body = payload.ok
    ? `<h1>Thank you</h1><p>We've received your details and will get back to you shortly.</p>
       <p><a href="${home}/" target="_top">Back to the website</a></p>`
    : `<h1>Sorry, your request wasn't sent</h1>
       <p>Please go back and check the form, or contact us directly:</p>
       <p><a href="https://wa.me/${CONFIG.WHATSAPP}" target="_top">WhatsApp us</a> ·
       <a href="mailto:${CONFIG.NOTIFY_EMAIL}" target="_top">${CONFIG.NOTIFY_EMAIL}</a></p>
       <p><a href="${home}/" target="_top">Back to the website</a></p>`;
  return HtmlService.createHtmlOutput(
    `<div style="font-family:system-ui,sans-serif;max-width:32rem;margin:4rem auto;padding:0 1rem;line-height:1.6">${body}</div>`,
  )
    .setTitle('Rsevora')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}
