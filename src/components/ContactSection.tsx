import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2, ExternalLink, Send } from 'lucide-react';
import { validateContactInput } from '../utils/formatters';

export function ContactSection() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const validation = validateContactInput({ name, email, message });
    if (!validation.valid) {
      setErrorMsg(validation.error);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, message }),
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        setErrorMsg(data?.error ?? 'Unable to send your message right now.');
        return;
      }

      setSuccessMsg(
        data?.confirmation ?? 'Thank you! Your message has been sent to RILORA DIGITAL SOLUTIONS.'
      );
      setName('');
      setEmail('');
      setMessage('');
    } catch {
      setErrorMsg('Network error while submitting the contact form. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="relative z-[1] scroll-mt-16 border-t border-[#E4E4E7]/70 bg-[#FAFAFA]/38 py-12 backdrop-blur-[3px] sm:py-14 dark:border-[#273449]/75 dark:bg-[#090D16]/40">
      <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Organization & Channel Links */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-[#09090B] sm:text-3xl dark:text-[#F8FAFC]">
              Contact & Links
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#CBD5E1]">
              Have feedback on the AI YouTube Search Assistant or want to connect with RILORA DIGITAL SOLUTIONS? Send a message or visit our official channels.
            </p>

            <dl className="mt-7 space-y-4 border-t border-[#E4E4E7] pt-6 text-sm dark:border-[#273449]">
              <div>
                <dt className="text-xs font-medium text-[#71717A] dark:text-[#94A3B8]">Organization</dt>
                <dd className="mt-1">
                  <a
                    href="https://rilora.vercel.app/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#09090B] hover:text-[#2563EB] dark:text-[#F8FAFC] dark:hover:text-[#93C5FD] transition-colors"
                  >
                    <span>RILORA DIGITAL SOLUTIONS</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-[#71717A] dark:text-[#94A3B8]">Priority YouTube Channel</dt>
                <dd className="mt-1">
                  <a
                    href="https://www.youtube.com/@chaithutechs247"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#09090B] hover:text-[#2563EB] dark:text-[#F8FAFC] dark:hover:text-[#93C5FD] transition-colors"
                  >
                    <span>CHAITHUTECHS247</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-xs font-medium text-[#71717A] dark:text-[#94A3B8]">LinkedIn</dt>
                <dd className="mt-1">
                  <a
                    href="https://www.linkedin.com/company/rilora/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold text-[#09090B] hover:text-[#2563EB] dark:text-[#F8FAFC] dark:hover:text-[#93C5FD] transition-colors"
                  >
                    <span>RILORA Digital Solutions on LinkedIn</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </dd>
              </div>
            </dl>
          </div>

          {/* Validated Contact Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="surface-3d-panel glass-panel rounded-2xl border border-[#D4D4D8]/90 p-6 dark:border-[#334155]/90 sm:p-7 space-y-5"
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold text-[#09090B] dark:text-[#F8FAFC]">
                    Full Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                      if (successMsg) setSuccessMsg(null);
                    }}
                    placeholder="Your name"
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2 text-sm text-[#09090B] placeholder:text-[#71717A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8] dark:focus:border-[#93C5FD] dark:focus:bg-[#111827] dark:focus:ring-[#93C5FD]/25"
                  />
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold text-[#09090B] dark:text-[#F8FAFC]">
                    Email Address
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMsg) setErrorMsg(null);
                      if (successMsg) setSuccessMsg(null);
                    }}
                    placeholder="you@example.com"
                    className="mt-1.5 min-h-[42px] w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2 text-sm text-[#09090B] placeholder:text-[#71717A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8] dark:focus:border-[#93C5FD] dark:focus:bg-[#111827] dark:focus:ring-[#93C5FD]/25"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold text-[#09090B] dark:text-[#F8FAFC]">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errorMsg) setErrorMsg(null);
                    if (successMsg) setSuccessMsg(null);
                  }}
                  placeholder="Share feedback, tutorial topic requests, or internship questions..."
                  className="mt-1.5 w-full rounded-xl border border-[#D4D4D8] bg-[#FAFAFA] px-3.5 py-2.5 text-sm text-[#09090B] placeholder:text-[#71717A] focus:border-[#2563EB] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 dark:border-[#334155] dark:bg-[#0F172A] dark:text-[#F8FAFC] dark:placeholder:text-[#94A3B8] dark:focus:border-[#93C5FD] dark:focus:bg-[#111827] dark:focus:ring-[#93C5FD]/25"
                />
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs text-[#991B1B] dark:border-red-500/40 dark:bg-red-950/40 dark:text-red-200"
                >
                  <AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626] dark:text-red-400" aria-hidden="true" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {successMsg && (
                <div
                  role="status"
                  className="flex items-center gap-2 rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] px-3.5 py-2.5 text-xs text-[#047857] dark:border-[#10B981]/40 dark:bg-[#059669]/20 dark:text-[#6EE7B7]"
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#059669] dark:text-[#6EE7B7]" aria-hidden="true" />
                  <span>{successMsg}</span>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-3d-primary inline-flex min-h-[42px] items-center justify-center gap-2 rounded-full bg-[#2563EB] px-5 py-2 text-xs font-semibold text-white hover:bg-[#1D4ED8] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-[#2563EB] dark:focus-visible:outline-[#93C5FD] focus-visible:outline-offset-2 whitespace-nowrap cursor-pointer"
                >
                  <span>{submitting ? 'Sending…' : 'Send Message'}</span>
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
