/**
 * Inline validation for lead forms: a plain-language message under each invalid field instead of
 * the browser's one-at-a-time bubbles. Uses the fields' own constraints (required, type, pattern, min…).
 *
 * A field is checked once the visitor leaves it, then live as they fix it; submitting checks everything
 * and moves focus to the first problem.
 */

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Problem =
  | 'customError'
  | 'valueMissing'
  | 'typeMismatch'
  | 'patternMismatch'
  | 'rangeUnderflow'
  | 'rangeOverflow'
  | 'stepMismatch'
  | 'badInput'
  | 'tooLong';

// customError first: those messages are set by our own rules (blank-only text).
const PROBLEMS: Problem[] = [
  'customError',
  'valueMissing',
  'badInput',
  'typeMismatch',
  'patternMismatch',
  'rangeUnderflow',
  'rangeOverflow',
  'stepMismatch',
  'tooLong',
];

/** Messages by field name. Anything not listed falls back to the browser's message. */
const MESSAGES: Record<string, Partial<Record<Problem, string>>> = {
  name: { valueMissing: 'Please enter your full name.' },
  phone: {
    valueMissing: 'Please enter your phone or WhatsApp number.',
    patternMismatch: 'Enter a phone number with 10–15 digits, e.g. +91 98765 43210.',
  },
  email: {
    valueMissing: 'Please enter your email address.',
    typeMismatch: 'Enter a valid email address, e.g. you@company.com.',
  },
  interest: { valueMissing: 'Please choose what you are looking for.' },
  message: { valueMissing: 'Please tell us a little about your project or problem.' },
  requestType: { valueMissing: 'Please choose the type of request.' },
  identifier: { valueMissing: 'Please enter the phone number or email you used with us.' },
  consent: { valueMissing: 'Please tick this box to agree before sending.' },
};

const isControl = (element: Element): element is Control =>
  element instanceof HTMLInputElement || element instanceof HTMLSelectElement || element instanceof HTMLTextAreaElement;

const isTextLike = (control: Control): control is HTMLInputElement | HTMLTextAreaElement =>
  control instanceof HTMLTextAreaElement ||
  (control instanceof HTMLInputElement && !['checkbox', 'radio', 'date', 'number', 'hidden'].includes(control.type));

/**
 * `required` accepts a value of only spaces, which the lead handler then rejects after trimming.
 * Treat it as missing here so the visitor gets the field's own message instead of a failed send.
 */
function syncBlank(control: Control): void {
  if (!isTextLike(control) || !control.required) return;
  const blank = control.value !== '' && control.value.trim() === '';
  control.setCustomValidity(blank ? (MESSAGES[control.name]?.valueMissing ?? 'Please fill in this field.') : '');
}

function messageFor(control: Control): string {
  const problem = PROBLEMS.find((key) => control.validity[key]);
  return (problem && MESSAGES[control.name]?.[problem]) || control.validationMessage;
}

export interface FormValidation {
  /** Checks every field, shows all messages and focuses the first invalid field. Returns true when valid. */
  validateAll(): boolean;
  /** Re-checks one field by name, e.g. after it was shown, hidden, enabled or disabled. */
  refresh(name: string): void;
}

export function attachValidation(form: HTMLFormElement, formIndex: number): FormValidation {
  // Our messages replace the browser's bubbles. Without JavaScript the native validation still applies.
  form.noValidate = true;

  const errors = new Map<string, HTMLElement>();
  const touched = new Set<string>();
  let submitted = false;

  /** Fields that take part in validation, grouped by name (a checkbox group shares one message). */
  const groups = () => {
    const byName = new Map<string, Control[]>();
    for (const element of form.elements) {
      if (!isControl(element) || !element.name || element.type === 'hidden') continue;
      byName.set(element.name, [...(byName.get(element.name) ?? []), element]);
    }
    return byName;
  };

  const errorElement = (name: string, anchor: Control): HTMLElement => {
    let element = errors.get(name);
    if (!element) {
      element = document.createElement('p');
      element.className = 'field__error';
      element.id = `lead-${formIndex}-${name}-error`;
      element.hidden = true;
      // A checkbox group gets one message under all its options; the consent box under its whole label.
      (anchor.closest('.choices, .consent') ?? anchor).after(element);
      errors.set(name, element);
    }
    return element;
  };

  const setDescribedBy = (control: Control, id: string, on: boolean) => {
    const ids = new Set((control.getAttribute('aria-describedby') ?? '').split(' ').filter(Boolean));
    if (on) ids.add(id);
    else ids.delete(id);
    if (ids.size > 0) control.setAttribute('aria-describedby', [...ids].join(' '));
    else control.removeAttribute('aria-describedby');
  };

  /** Shows or clears the message for one group. Returns the first invalid control, if any. */
  const check = (name: string, controls: Control[]): Control | undefined => {
    controls.forEach(syncBlank);
    const invalid = controls.find((control) => control.willValidate && !control.validity.valid);
    if (!invalid && !errors.has(name)) return undefined;

    const element = errorElement(name, controls[0]);
    element.textContent = invalid ? messageFor(invalid) : '';
    element.hidden = !invalid;
    for (const control of controls) {
      if (invalid) control.setAttribute('aria-invalid', 'true');
      else control.removeAttribute('aria-invalid');
      setDescribedBy(control, element.id, Boolean(invalid));
    }
    return invalid;
  };

  /** Re-checks a field the visitor has already been told about (or left, or tried to submit). */
  const refresh = (name: string) => {
    const controls = groups().get(name);
    if (controls && (submitted || touched.has(name) || errors.has(name))) check(name, controls);
  };

  // Check a field once the visitor has finished with it, then keep its message up to date while they fix it.
  form.addEventListener('focusout', (event) => {
    const target = event.target;
    if (!(target instanceof Element) || !isControl(target) || !target.name) return;
    // Moving between options of the same group isn't "leaving" the field yet.
    const next = (event as FocusEvent).relatedTarget;
    if (next instanceof Element && isControl(next) && next.name === target.name) return;
    touched.add(target.name);
    refresh(target.name);
  });
  const onEdit = (event: Event) => {
    const target = event.target;
    if (!(target instanceof Element) || !isControl(target) || !target.name) return;
    if (target.type === 'checkbox' || target.type === 'radio') touched.add(target.name);
    refresh(target.name);
  };
  form.addEventListener('input', onEdit);
  form.addEventListener('change', onEdit);
  form.addEventListener('reset', () => {
    submitted = false;
    touched.clear();
    setTimeout(() => groups().forEach((controls, name) => errors.has(name) && check(name, controls)));
  });

  return {
    validateAll() {
      submitted = true;
      let first: Control | undefined;
      groups().forEach((controls, name) => {
        const invalid = check(name, controls);
        first ??= invalid;
      });
      if (first) first.focus();
      return !first;
    },
    refresh,
  };
}
