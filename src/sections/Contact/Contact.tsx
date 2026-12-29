import { useState, useCallback, useEffect, useRef, type ChangeEvent, type FormEvent } from 'react';
import { Check } from 'lucide-react';
import Picture from '@/components/Picture';
import { PROJECT_TYPES } from '@/data/contact';
import type { ContactFormData } from '@/types';
import './Contact.css';

const INITIAL_FORM: ContactFormData = { name: '', email: '', project: '', message: '' };

/** Where the enquiry lands. Also shown in CONTACT_LINKS, so keep the two in step. */
const INBOX = 'akashkk937@gmail.com';

/* First choice: our own Vercel function (api/contact.ts), which sends a
   designed email through Resend. */
const API = '/api/contact';

/* Fallback: Web3Forms, for when that function is not there - `npm run dev`
   has no /api, and the deploy answers 503 until RESEND_API_KEY is set. Its
   access key is public by design (it only delivers to the one address it was
   issued for) but still lives in an env var rather than in the repo, so the
   address cannot be scraped straight off GitHub. */
const WEB3FORMS = 'https://api.web3forms.com/submit';
const ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY as string | undefined;

type Status = 'idle' | 'sending' | 'sent' | 'error';
type Reply = { success?: boolean; message?: string } | null;

const OFFLINE = 'Your message could not be sent. Please check your connection and try again.';

/* Resolves only once the enquiry has actually gone; throws with a message a
   visitor can read otherwise. */
async function sendEnquiry(form: ContactFormData): Promise<void> {
  let res: Response | null = null;
  try {
    res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(form),
    });
  } catch {
    res = null;
  }

  /* Fall back only when the function is plainly absent or not set up - never
     after it tried and failed, which could deliver the message twice. A non-
     JSON answer is the dev server or the SPA fallback, not the function. */
  const isJson = res?.headers.get('content-type')?.includes('application/json') ?? false;
  const absent = !res || !isJson || res.status === 404 || res.status === 405 || res.status === 503;
  if (res && !absent) {
    const data = (await res.json().catch(() => null)) as Reply;
    if (!res.ok || !data?.success) {
      throw new Error(data?.message || `The mail service refused the request (${res.status}).`);
    }
    return;
  }

  if (!ACCESS_KEY) throw new Error('The form is not connected yet.');
  const fallback = await fetch(WEB3FORMS, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      access_key: ACCESS_KEY,
      subject: `Portfolio enquiry: ${form.project || 'General'} - ${form.name}`,
      from_name: 'Portfolio contact form',
      /* so hitting Reply in the inbox answers the sender, not the relay */
      replyto: form.email,
      name: form.name,
      email: form.email,
      project: form.project,
      message: form.message,
    }),
  }).catch(() => {
    throw new Error(OFFLINE);
  });
  const data = (await fallback.json().catch(() => null)) as Reply;
  if (!fallback.ok || !data?.success) {
    throw new Error(data?.message || `The mail service refused the request (${fallback.status}).`);
  }
}

export default function Contact() {
  const [form, setForm] = useState<ContactFormData>(INITIAL_FORM);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');
  /* Honeypot. Real people never see this field, so anything that fills it is a
     bot - we drop the submission and show the same success panel, because
     telling a scraper it failed only invites it to try again. */
  const [botcheck, setBotcheck] = useState('');

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      // `required` is satisfied by spaces alone; the mail service is not
      e.target.setCustomValidity(value && !value.trim() ? 'Please fill in this field.' : '');
      setForm((f) => ({ ...f, [name]: value }));
    },
    [],
  );

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();
      if (status === 'sending') return;

      if (botcheck) {
        setForm(INITIAL_FORM);
        setStatus('sent');
        return;
      }

      setStatus('sending');
      setError('');
      try {
        await sendEnquiry({
          ...form,
          name: form.name.trim(),
          email: form.email.trim(),
          message: form.message.trim(),
        });
        /* Clear only once it has actually gone. The old handler cleared on
           submit, so anything that failed took the visitor's message with it. */
        setForm(INITIAL_FORM);
        setStatus('sent');
      } catch (err) {
        setStatus('error');
        setError(
          err instanceof Error && err.message
            ? `${err.message} You can also email ${INBOX} directly.`
            : `Something went wrong. You can also email ${INBOX} directly.`,
        );
      }
    },
    [form, status, botcheck],
  );

  /* The button that had focus goes when the form is replaced; its container
     stays through both, so focus waits there instead of dropping to the top of
     the page. */
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status === 'sent') wrapRef.current?.focus({ preventScroll: true });
  }, [status]);

  /* Hand the form back after a beat, the way it did before. */
  useEffect(() => {
    if (status !== 'sent') return;
    const timer = setTimeout(() => setStatus('idle'), 6000);
    return () => clearTimeout(timer);
  }, [status]);

  return (
    <section className="contact" id="contact">
      {/* Backdrop for the whole section, built the way the hero's is: the
          image first, then a charcoal scrim that does the work of keeping the
          copy legible. Decorative, so it is hidden from assistive tech and
          takes no pointer events. It sits at the very bottom of the page and
          outweighs everything above it, so it loads lazily rather than
          competing with the fold. */}
      <div className="contact__bg" aria-hidden="true">
        <Picture src="/contact-banner.webp" sizes="100vw" alt="" loading="lazy" decoding="async" />
        <div className="contact__bg-scrim" />
      </div>

      <div className="contact__inner">
        <div className="contact__left">
          <p className="section-eyebrow light" data-reveal>
            <span className="eyebrow-line" />
            Get In Touch
          </p>
          <h2 className="contact__title" data-reveal>
            {/* One span per line, as in the hero: the lines are blocks, so
                they break on their own and each becomes its own hover
                target. em stays for the accent word. */}
            <span className="contact__word">Let&apos;s build </span>
            <span className="contact__word">something </span>
            <span className="contact__word">
              <em>brilliant</em>{' '}
            </span>
            <span className="contact__word">together.</span>
          </h2>
        </div>

        <div className="contact__form-wrap" ref={wrapRef} tabIndex={-1} data-reveal>
          {status === 'sent' ? (
            <div className="contact__success" role="status">
              <div className="contact__success-icon">
                <Check size={32} strokeWidth={2.5} />
              </div>
              <h3>Message sent</h3>
              <p>I'll get back to you as soon as I can.</p>
            </div>
          ) : (
            <form className="contact__form" onSubmit={handleSubmit}>
              <div className="contact__row">
                <div className="contact__field">
                  <label htmlFor="contact-name">Your Name</label>
                  <input
                    id="contact-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Rahul Kumar"
                    required
                    autoComplete="name"
                    autoCapitalize="words"
                    enterKeyHint="next"
                  />
                </div>
                <div className="contact__field">
                  <label htmlFor="contact-email">Email Address</label>
                  <input
                    id="contact-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="rahul@company.com"
                    required
                    autoComplete="email"
                    inputMode="email"
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck={false}
                    enterKeyHint="next"
                  />
                </div>
              </div>
              <div className="contact__field">
                <label htmlFor="contact-project">Project Type</label>
                <select
                  id="contact-project"
                  name="project"
                  value={form.project}
                  onChange={handleChange}
                  required
                >
                  <option value="" disabled>
                    Select a project type
                  </option>
                  {PROJECT_TYPES.map((type) => (
                    <option key={type}>{type}</option>
                  ))}
                </select>
              </div>
              <div className="contact__field">
                <label htmlFor="contact-message">Tell me about your project</label>
                <textarea
                  id="contact-message"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={5}
                  placeholder="Share your vision, timeline, and goals..."
                  required
                  autoCapitalize="sentences"
                />
              </div>
              {/* off-canvas rather than display:none - a bot reading the DOM
                  cannot tell this apart from a real field, and a screen reader
                  is told to skip it */}
              <input
                type="text"
                name="botcheck"
                value={botcheck}
                onChange={(e) => setBotcheck(e.target.value)}
                className="contact__botcheck"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />

              {status === 'error' && (
                <p className="contact__error" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="contact__submit"
                data-cursor
                disabled={status === 'sending'}
              >
                {status === 'sending' ? 'Sending...' : 'Send Message'}
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
                  <path
                    d="M3 9H15M11 5l4 4-4 4"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
