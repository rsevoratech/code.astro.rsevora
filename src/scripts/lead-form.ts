/**
 * Behaviour for lead forms marked with `data-lead-form`.
 *
 * - With `data-endpoint` set (Google Apps Script web app): POSTs the form, then redirects to /thank-you/,
 *   or shows `data-success-message` inline when the form sets one.
 * - Without an endpoint (before the forms are set up), or if the POST fails: offers to send the enquiry,
 *   pre-filled, on WhatsApp or by email (`data-email`), so no lead is lost.
 * - Field errors are shown inline (form-validation.ts). The submit button looks disabled until consent is
 *   given, but stays focusable and clickable (aria-disabled), so pressing it explains what is missing.
 * - Links can pre-select options: /contact/?interest=audit&service=cloud-devops#enquiry
 *   (any <select> whose name matches a query parameter and has an option with that `data-id`).
 */

import { attachValidation } from './form-validation';

const FIELD_LABELS: Record<string, string> = {
  requestType: 'Request',
  name: 'Name',
  identifier: 'Phone or email used with us',
  organisation: 'Company',
  phone: 'Phone',
  email: 'Email',
  interest: 'Looking for',
  service: 'Service',
  budget: 'Budget',
  timeline: 'Timeline',
  message: 'Details',
};

const THANK_YOU_PATH = '/thank-you/';
/** Apps Script usually answers in 2–8 s; give up after this and offer WhatsApp / email instead. */
const SUBMIT_TIMEOUT_MS = 20_000;

function collectFields(data: FormData): Map<string, string> {
  const fields = new Map<string, string>();
  for (const [key, value] of data) {
    const text = String(value).trim();
    if (!text) continue;
    fields.set(key, fields.has(key) ? `${fields.get(key)}, ${text}` : text);
  }
  return fields;
}

function enquiryText(heading: string, fields: Map<string, string>): string {
  const lines = [heading, ''];
  for (const [key, label] of Object.entries(FIELD_LABELS)) {
    const value = fields.get(key);
    if (value) lines.push(`${label}: ${value}`);
  }
  return lines.join('\n');
}

interface StatusLink {
  href: string;
  text: string;
  className?: string;
}

/** Pre-selects options named in the page address, e.g. ?interest=audit. */
function applyQuery(form: HTMLFormElement): void {
  const query = new URLSearchParams(window.location.search);
  form.querySelectorAll<HTMLSelectElement>('select[name]').forEach((select) => {
    const wanted = query.get(select.name);
    if (!wanted) return;
    const option = [...select.options].find((item) => item.dataset.id === wanted);
    if (option) select.value = option.value;
  });
}

function initLeadForm(form: HTMLFormElement, index: number): void {
  const validation = attachValidation(form, index);
  const endpoint = form.dataset.endpoint ?? '';
  const whatsapp = form.dataset.whatsapp ?? '';
  const email = form.dataset.email ?? '';
  const emailSubject = form.dataset.emailSubject ?? 'Website enquiry';
  const heading = form.dataset.whatsappHeading ?? 'New enquiry';
  const status = form.querySelector<HTMLElement>('[data-form-status]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const submitLabel = submit?.textContent ?? '';
  const successMessage = form.dataset.successMessage;
  // Focusable from script only, so a send failure can be brought into view.
  if (status) status.tabIndex = -1;

  const setStatus = (message: string, tone: 'info' | 'error' = 'info', links: StatusLink[] = []) => {
    if (!status) return;
    status.dataset.tone = tone;
    status.textContent = message;
    if (links.length === 0) return;
    const actions = document.createElement('span');
    actions.className = 'form__status-actions';
    for (const link of links) {
      const anchor = document.createElement('a');
      anchor.href = link.href;
      if (link.href.startsWith('http')) {
        anchor.target = '_blank';
        anchor.rel = 'noopener';
      }
      if (link.className) anchor.className = link.className;
      anchor.textContent = link.text;
      actions.append(anchor);
    }
    status.append(actions);
  };

  /** Ways to send the enquiry directly when it cannot be (or was not) posted to the endpoint. */
  const directOptions = (fields: Map<string, string>): StatusLink[] => {
    const text = enquiryText(heading, fields);
    const options: StatusLink[] = [
      {
        href: `https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`,
        text: 'Send on WhatsApp',
        className: 'btn btn--whatsapp btn--sm',
      },
    ];
    if (email) {
      options.push({
        href: `mailto:${email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(text)}`,
        text: 'Send by email',
        className: 'btn btn--ghost btn--sm',
      });
    }
    return options;
  };

  const consent = form.querySelector<HTMLInputElement>('input[name="consent"]');
  const consentHint = form.querySelector<HTMLElement>('[data-consent-hint]');
  let busy = false;
  const syncSubmit = () => {
    const agreed = !consent || consent.checked;
    if (submit) {
      submit.disabled = busy;
      submit.setAttribute('aria-disabled', String(!agreed));
    }
    // Once the box shows its own error message the hint would only repeat it.
    if (consentHint) consentHint.hidden = agreed || consent?.getAttribute('aria-invalid') === 'true';
  };
  // Registered after the validation listeners, so it sees the box's latest error state.
  form.addEventListener('change', syncSubmit);
  form.addEventListener('reset', () => setTimeout(syncSubmit));

  const setBusy = (value: boolean, label = 'Sending…') => {
    busy = value;
    if (submit) {
      submit.textContent = value ? label : submitLabel;
      if (value) submit.setAttribute('aria-busy', 'true');
      else submit.removeAttribute('aria-busy');
    }
    syncSubmit();
  };

  const succeed = () => {
    form.reset();
    if (!successMessage) {
      // Cleared first so pressing Back doesn't bring the sent form back, ready to be sent twice.
      window.location.assign(THANK_YOU_PATH);
      return;
    }
    setBusy(false);
    setStatus(successMessage);
  };

  applyQuery(form);
  syncSubmit();

  // Pressing Back after leaving for /thank-you/ can restore the page from the back/forward cache
  // with the button still showing "Sending…".
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) setBusy(false);
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (busy) return;
    const valid = validation.validateAll();
    syncSubmit();
    if (!valid) return;

    const data = new FormData(form);

    // Honeypot filled in: almost certainly a bot. Pretend success and drop it.
    if (data.get('website')) {
      succeed();
      return;
    }

    const options = directOptions(collectFields(data));

    if (!endpoint) {
      setStatus('Your message is ready. Choose how to send it:', 'info', options);
      return;
    }

    setBusy(true);
    setStatus('');
    try {
      const body = new URLSearchParams();
      for (const [key, value] of data) body.append(key, String(value));
      body.append('page', window.location.pathname);
      // Tells the handler to answer with JSON; a plain no-JavaScript form post gets a readable page instead.
      body.append('via', 'fetch');

      // Simple form-encoded POST: no CORS preflight, which Apps Script cannot answer.
      const response = await fetch(endpoint, { method: 'POST', body, signal: AbortSignal.timeout(SUBMIT_TIMEOUT_MS) });
      const result: { ok?: boolean } = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok) throw new Error(`Lead submission failed (${response.status})`);

      succeed();
    } catch (error) {
      console.error(error);
      setStatus(
        'Sorry, something went wrong while sending your message. You can send it directly instead:',
        'error',
        options,
      );
      setBusy(false);
      // Move focus to the message so it is seen (and read out) even if the visitor scrolled away.
      status?.focus();
    }
  });
}

export function initLeadForms(): void {
  document
    .querySelectorAll<HTMLFormElement>('form[data-lead-form]')
    .forEach((form, index) => initLeadForm(form, index));
}
