import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Loader2,
  Mail,
  RotateCcw,
  Send,
} from 'lucide-react';
import { PROFILE } from '../../data/profile';
import { useByteMascot } from '../../hooks/useByteMascot';
import { ApiClientError, apiClient, type ContactResponse } from '../../lib/api';

interface ContactSectionProps {
  prefilledInquiry?: { subject: string; key: number } | null;
}

type FieldErrors = Partial<Record<'name' | 'email' | 'subject' | 'message', string>>;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactSection({ prefilledInquiry }: ContactSectionProps) {
  const { say } = useByteMascot();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [staticFallbackMailto, setStaticFallbackMailto] = useState<string | null>(null);
  const [successReceipt, setSuccessReceipt] = useState<ContactResponse | null>(null);
  const [copiedChannel, setCopiedChannel] = useState<string | null>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const subjectRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (prefilledInquiry) {
      setSubject(prefilledInquiry.subject);
      setSuccessReceipt(null);
      setApiError(null);
    }
  }, [prefilledInquiry]);

  const validateFields = (values: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): FieldErrors => {
    const errors: FieldErrors = {};
    const tName = values.name.trim();
    const tEmail = values.email.trim();
    const tSubject = values.subject.trim();
    const tMessage = values.message.trim();

    if (tName.length < 2) {
      errors.name = 'Name must be at least 2 characters.';
    } else if (tName.length > 100) {
      errors.name = 'Name must be 100 characters or fewer.';
    }

    if (!tEmail || !EMAIL_REGEX.test(tEmail)) {
      errors.email = 'Please enter a valid email address.';
    } else if (tEmail.length > 254) {
      errors.email = 'Email must be 254 characters or fewer.';
    }

    if (tSubject.length < 3) {
      errors.subject = 'Subject must be at least 3 characters.';
    } else if (tSubject.length > 150) {
      errors.subject = 'Subject must be 150 characters or fewer.';
    }

    if (tMessage.length < 10) {
      errors.message = 'Message must be at least 10 characters.';
    } else if (tMessage.length > 2000) {
      errors.message = 'Message must be 2000 characters or fewer.';
    }

    return errors;
  };

  const focusFirstInvalid = (errors: FieldErrors) => {
    if (errors.name) nameRef.current?.focus();
    else if (errors.email) emailRef.current?.focus();
    else if (errors.subject) subjectRef.current?.focus();
    else if (errors.message) messageRef.current?.focus();
  };

  const handleBlur = (field: keyof FieldErrors) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const errors = validateFields({ name, email, subject, message });
    setFieldErrors((prev) => ({ ...prev, [field]: errors[field] }));
  };

  const submitForm = async () => {
    setTouched({ name: true, email: true, subject: true, message: true });
    setApiError(null);
    setStaticFallbackMailto(null);

    const errors = validateFields({ name, email, subject, message });
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      focusFirstInvalid(errors);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await apiClient.submitContact({
        name: name.trim(),
        email: email.trim(),
        subject: subject.trim(),
        message: message.trim(),
      });
      setSuccessReceipt(response.data);
      say('Message received! Parikshit will get back to you soon.', 'happy', 5000);
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.code === 'VALIDATION_ERROR' && err.details) {
          const mapped: FieldErrors = {
            name: err.details.name?.[0],
            email: err.details.email?.[0],
            subject: err.details.subject?.[0],
            message: err.details.message?.[0],
          };
          setFieldErrors(mapped);
          focusFirstInvalid(mapped);
        }
        if (err.code === 'STATIC_HOST_NO_API') {
          const mailSubject = encodeURIComponent(subject.trim());
          const mailBody = encodeURIComponent(
            `Hi Parikshit,\n\nFrom: ${name.trim()} (${email.trim()})\n\n${message.trim()}`
          );
          setStaticFallbackMailto(`mailto:${PROFILE.email}?subject=${mailSubject}&body=${mailBody}`);
          setApiError(
            `EmailJS is ready, but Service ID / Template ID / Public Key are not configured yet on this static GitHub Pages build. Use "Open in Email App" below to send your message directly to ${PROFILE.email}.`
          );
        } else if (err.status === 429 || err.code === 'RATE_LIMITED') {
          setApiError(
            `Too many messages sent recently. Please wait a moment or email ${PROFILE.email} directly.`
          );
        } else {
          setApiError(err.message || "Couldn't deliver right now. Please try again.");
        }
      } else {
        setApiError("Couldn't deliver right now. Please check your connection and try again.");
      }
      say('Oops—delivery hit a snag. Your draft is still safe!', 'alert', 4500);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void submitForm();
  };

  const handleResetAfterSuccess = () => {
    setName('');
    setEmail('');
    setSubject('');
    setMessage('');
    setFieldErrors({});
    setTouched({});
    setApiError(null);
    setStaticFallbackMailto(null);
    setSuccessReceipt(null);
  };

  const copyText = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedChannel(id);
      window.setTimeout(() => setCopiedChannel(null), 1800);
    } catch {
      setCopiedChannel(null);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="bg-[#101014] py-20 md:py-28 lg:py-32"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-[#C6FF00]">
          09 // CONTACT
        </p>
        <h2
          id="contact-heading"
          className="mt-3 font-display text-[1.875rem] font-bold leading-[1.08] tracking-[-0.03em] text-[#F8FAFC] sm:text-5xl lg:leading-[1.05]"
        >
          Got a cool idea?
          <br />
          <span className="text-[#94A3B8]">Let&apos;s build it.</span>
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: BYTE Quote + Direct Channels */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border border-[#C6FF00]/30 bg-[#16161D] p-5">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#C6FF00]">
                BYTE // Transmission Ready
              </p>
              <p className="mt-2 font-display text-lg font-medium text-[#F8FAFC]">
                &ldquo;Your next great idea might start with one message.&rdquo;
              </p>
            </div>

            {/* Email Card */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#16161D] p-4">
              <a
                href={`mailto:${PROFILE.email}`}
                className="flex min-w-0 flex-1 items-center gap-3 group"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C6FF00]/12 text-[#C6FF00]">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                    Email
                  </p>
                  <p className="truncate text-sm font-medium text-[#F8FAFC] group-hover:text-[#C6FF00]">
                    {PROFILE.email}
                  </p>
                </div>
              </a>
              <button
                type="button"
                onClick={() => void copyText('email', PROFILE.email)}
                aria-label="Copy email address"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0F] text-[#CBD5E1] hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
              >
                {copiedChannel === 'email' ? (
                  <Check className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* LinkedIn Card */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#16161D] p-4">
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 flex-1 items-center gap-3 group"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#A78BFA]">
                  <Linkedin className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                    LinkedIn
                  </p>
                  <p className="flex items-center gap-1 truncate text-sm font-medium text-[#F8FAFC] group-hover:text-[#C6FF00]">
                    <span className="truncate">{PROFILE.linkedinHandle}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </p>
                </div>
              </a>
              <button
                type="button"
                onClick={() => void copyText('linkedin', PROFILE.linkedinUrl)}
                aria-label="Copy LinkedIn URL"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0F] text-[#CBD5E1] hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
              >
                {copiedChannel === 'linkedin' ? (
                  <Check className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* GitHub Card */}
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#16161D] p-4">
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-w-0 flex-1 items-center gap-3 group"
              >
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#F8FAFC]">
                  <Github className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                    GitHub
                  </p>
                  <p className="flex items-center gap-1 truncate text-sm font-medium text-[#F8FAFC] group-hover:text-[#C6FF00]">
                    <span className="truncate">{PROFILE.githubHandle}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </p>
                </div>
              </a>
              <button
                type="button"
                onClick={() => void copyText('github', PROFILE.githubUrl)}
                aria-label="Copy GitHub URL"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0B0B0F] text-[#CBD5E1] hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
              >
                {copiedChannel === 'github' ? (
                  <Check className="h-4 w-4 text-[#4ADE80]" aria-hidden="true" />
                ) : (
                  <Copy className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>

            {/* Resume Card */}
            <a
              href={PROFILE.resumePdfUrl}
              download={PROFILE.resumeFileName}
              className="flex items-center justify-between gap-3 rounded-2xl border border-white/[0.08] bg-[#16161D] p-4 transition-colors hover:border-[#C6FF00]/45"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#C6FF00] text-[#0B0B0F]">
                  <Download className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                    Resume
                  </p>
                  <p className="text-sm font-semibold text-[#F8FAFC]">Download Resume PDF</p>
                </div>
              </div>
              <span className="font-mono text-xs text-[#C6FF00]">PDF</span>
            </a>
          </div>

          {/* Right Column: Functional Contact Form */}
          <div className="rounded-3xl border border-white/10 bg-[#16161D] p-6 shadow-2xl sm:p-8 lg:col-span-7">
            {successReceipt ? (
              <div aria-live="polite" className="space-y-5 py-4">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#22C55E]/15 text-[#4ADE80]">
                  <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-2xl font-bold text-[#F8FAFC]">
                    Message delivered!
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
                    {successReceipt.message}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 rounded-2xl border border-white/10 bg-[#0B0B0F] p-4 sm:grid-cols-2">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                      Reference ID
                    </p>
                    <p className="mt-1 break-all font-mono text-xs text-[#C6FF00]">
                      {successReceipt.referenceId}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#94A3B8]">
                      Delivery Status
                    </p>
                    <p className="mt-1 font-mono text-xs text-[#4ADE80]">
                      {successReceipt.emailSent
                        ? 'Saved to inbox & email sent'
                        : 'Saved to portfolio inbox'}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleResetAfterSuccess}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#C6FF00] px-6 py-2.5 text-sm font-semibold text-[#0B0B0F] hover:shadow-lime-sm"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  {/* Name */}
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block font-mono text-xs font-medium text-[#CBD5E1]"
                    >
                      Name <span className="text-[#C6FF00]">*</span>
                    </label>
                    <input
                      id="contact-name"
                      ref={nameRef}
                      type="text"
                      required
                      value={name}
                      disabled={isSubmitting}
                      onChange={(e) => {
                        setName(e.target.value);
                        if (touched.name) {
                          const errs = validateFields({
                            name: e.target.value,
                            email,
                            subject,
                            message,
                          });
                          setFieldErrors((prev) => ({ ...prev, name: errs.name }));
                        }
                      }}
                      onBlur={() => handleBlur('name')}
                      placeholder="Alex Rivera"
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                      className={`mt-2 w-full rounded-xl border bg-[#0B0B0F] px-4 py-3 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:outline-none disabled:opacity-60 ${
                        fieldErrors.name
                          ? 'border-[#EF4444]'
                          : 'border-white/10 focus:border-[#C6FF00]/60'
                      }`}
                    />
                    {fieldErrors.name && (
                      <p id="contact-name-error" className="mt-1.5 text-xs text-[#F87171]">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  {/* Email */}
                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block font-mono text-xs font-medium text-[#CBD5E1]"
                    >
                      Email <span className="text-[#C6FF00]">*</span>
                    </label>
                    <input
                      id="contact-email"
                      ref={emailRef}
                      type="email"
                      required
                      value={email}
                      disabled={isSubmitting}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (touched.email) {
                          const errs = validateFields({
                            name,
                            email: e.target.value,
                            subject,
                            message,
                          });
                          setFieldErrors((prev) => ({ ...prev, email: errs.email }));
                        }
                      }}
                      onBlur={() => handleBlur('email')}
                      placeholder="alex@company.com"
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                      className={`mt-2 w-full rounded-xl border bg-[#0B0B0F] px-4 py-3 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:outline-none disabled:opacity-60 ${
                        fieldErrors.email
                          ? 'border-[#EF4444]'
                          : 'border-white/10 focus:border-[#C6FF00]/60'
                      }`}
                    />
                    {fieldErrors.email && (
                      <p id="contact-email-error" className="mt-1.5 text-xs text-[#F87171]">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                {/* Subject */}
                <div>
                  <label
                    htmlFor="contact-subject"
                    className="block font-mono text-xs font-medium text-[#CBD5E1]"
                  >
                    Subject <span className="text-[#C6FF00]">*</span>
                  </label>
                  <input
                    id="contact-subject"
                    ref={subjectRef}
                    type="text"
                    required
                    value={subject}
                    disabled={isSubmitting}
                    onChange={(e) => {
                      setSubject(e.target.value);
                      if (touched.subject) {
                        const errs = validateFields({
                          name,
                          email,
                          subject: e.target.value,
                          message,
                        });
                        setFieldErrors((prev) => ({ ...prev, subject: errs.subject }));
                      }
                    }}
                    onBlur={() => handleBlur('subject')}
                    placeholder="Backend role / Project collaboration"
                    aria-invalid={Boolean(fieldErrors.subject)}
                    aria-describedby={fieldErrors.subject ? 'contact-subject-error' : undefined}
                    className={`mt-2 w-full rounded-xl border bg-[#0B0B0F] px-4 py-3 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:outline-none disabled:opacity-60 ${
                      fieldErrors.subject
                        ? 'border-[#EF4444]'
                        : 'border-white/10 focus:border-[#C6FF00]/60'
                    }`}
                  />
                  {fieldErrors.subject && (
                    <p id="contact-subject-error" className="mt-1.5 text-xs text-[#F87171]">
                      {fieldErrors.subject}
                    </p>
                  )}
                </div>

                {/* Message */}
                <div>
                  <div className="flex items-center justify-between">
                    <label
                      htmlFor="contact-message"
                      className="block font-mono text-xs font-medium text-[#CBD5E1]"
                    >
                      Message <span className="text-[#C6FF00]">*</span>
                    </label>
                    <span className="font-mono text-[11px] text-[#94A3B8]">
                      {message.length} / 2000
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    ref={messageRef}
                    rows={5}
                    required
                    maxLength={2000}
                    value={message}
                    disabled={isSubmitting}
                    onChange={(e) => {
                      setMessage(e.target.value);
                      if (touched.message) {
                        const errs = validateFields({
                          name,
                          email,
                          subject,
                          message: e.target.value,
                        });
                        setFieldErrors((prev) => ({ ...prev, message: errs.message }));
                      }
                    }}
                    onBlur={() => handleBlur('message')}
                    placeholder="Tell me about the role, system, or idea..."
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                    className={`mt-2 w-full rounded-xl border bg-[#0B0B0F] px-4 py-3 text-sm text-[#F8FAFC] placeholder-[#94A3B8]/60 focus:outline-none disabled:opacity-60 ${
                      fieldErrors.message
                        ? 'border-[#EF4444]'
                        : 'border-white/10 focus:border-[#C6FF00]/60'
                    }`}
                  />
                  {fieldErrors.message && (
                    <p id="contact-message-error" className="mt-1.5 text-xs text-[#F87171]">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {/* API / Network Error Banner */}
                {apiError && (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EF4444]/40 bg-[#EF4444]/10 p-4 text-xs text-[#F87171]"
                  >
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{apiError}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {staticFallbackMailto && (
                        <a
                          href={staticFallbackMailto}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#C6FF00] px-3.5 py-1.5 font-mono text-[11px] font-semibold text-[#0B0B0F] hover:shadow-lime"
                        >
                          <Mail className="h-3 w-3" aria-hidden="true" />
                          <span>Open in Email App</span>
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => void submitForm()}
                        disabled={isSubmitting}
                        className="inline-flex items-center gap-1 rounded-full border border-[#F87171]/45 bg-[#0B0B0F] px-3 py-1.5 font-mono text-[11px] font-semibold text-[#F87171] hover:bg-[#EF4444]/20"
                      >
                        <RotateCcw className="h-3 w-3" aria-hidden="true" />
                        <span>Retry</span>
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-[#C6FF00] px-6 py-3 text-sm font-semibold text-[#0B0B0F] transition-all hover:shadow-lime disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4" aria-hidden="true" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
