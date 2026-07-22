import { useState, useCallback, type ChangeEvent, type FormEvent } from 'react';
import { useInView } from 'react-intersection-observer';
import { Check } from 'lucide-react';
import { CONTACT_LINKS, PROJECT_TYPES } from '@/data/contact';
import type { ContactFormData } from '@/types';
import './Contact.css';

const INITIAL_FORM: ContactFormData = { name: '', email: '', project: '', message: '' };

export default function Contact() {
  const { ref, inView } = useInView({ threshold: 0.1, triggerOnce: true });
  const [form, setForm] = useState<ContactFormData>(INITIAL_FORM);
  const [sent, setSent] = useState(false);

  const handleChange = useCallback(
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
      const { name, value } = e.target;
      setForm((f) => ({ ...f, [name]: value }));
    },
    [],
  );

  const handleSubmit = useCallback((e: FormEvent) => {
    e.preventDefault();
    setSent(true);
    setForm(INITIAL_FORM);
    const timer = setTimeout(() => setSent(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="contact" id="contact" ref={ref}>
      <div className="contact__inner">
        <div className="contact__left">
          <p className={`section-eyebrow light ${inView ? 'in-view' : ''}`}>
            <span className="eyebrow-line" />
            Get In Touch
          </p>
          <h2 className={`contact__title ${inView ? 'in-view' : ''}`}>
            Let's build
            <br />
            something
            <br />
            <em>brilliant</em>
            <br />
            together.
          </h2>
          <div className={`contact__links ${inView ? 'in-view' : ''}`}>
            {CONTACT_LINKS.map(({ label, href }) => {
              const external = href.startsWith('http');
              return (
              <a
                key={label}
                href={href}
                className="contact__link"
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                data-cursor
              >
                <span className="contact__link-label">{label}</span>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                  <path
                    d="M2 7H12M8.5 3.5l3.5 3.5-3.5 3.5"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </a>
              );
            })}
          </div>
        </div>

        <div className={`contact__form-wrap ${inView ? 'in-view' : ''}`}>
          {sent ? (
            <div className="contact__success" role="status">
              <div className="contact__success-icon">
                <Check size={32} strokeWidth={2.5} />
              </div>
              <h3>Message sent!</h3>
              <p>I'll get back to you within 24 hours.</p>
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
                />
              </div>
              <button type="submit" className="contact__submit" data-cursor data-magnetic>
                Send Message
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
