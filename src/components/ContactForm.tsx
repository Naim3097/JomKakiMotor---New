"use client";

import { useState } from "react";
import { ChevronDown } from "./icons";
import { useSite } from "./SiteContext";
import { useI18n } from "./I18nContext";

/**
 * Contact form per R1 slide 42. Currently composes a prefilled email to
 * enquiries@ (no backend required); swap the submit handler for a Resend/API
 * route before launch if server-side delivery is preferred.
 */
export default function ContactForm() {
  const { email } = useSite();
  const { t: dict, fmt } = useI18n();
  const t = dict.info.contactForm;
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    branch: "",
    message: "",
  });

  /**
   * Per-field input restrictions — invalid characters are dropped as the
   * user types, and `pattern` still validates on submit as a backstop.
   */
  const SANITIZERS: Partial<Record<keyof typeof form, (v: string) => string>> = {
    // Letters (incl. accents), spaces and ' - . / only — no digits in names
    name: (v) => v.replace(/[^\p{L}\s'\-./]/gu, "").slice(0, 100),
    // Digits only, with an optional leading + for country code
    phone: (v) => {
      const plus = v.startsWith("+") ? "+" : "";
      return (plus + v.replace(/\D/g, "")).slice(0, 15);
    },
    email: (v) => v.replace(/\s/g, "").slice(0, 254),
    message: (v) => v.slice(0, 2000),
  };

  const set = (key: keyof typeof form) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const clean = SANITIZERS[key]?.(e.target.value) ?? e.target.value;
    setForm((f) => ({ ...f, [key]: clean }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const subject = fmt(t.mail.subject, { branch: form.branch || t.mail.general, name: form.name });
    const body = [
      `${t.mail.name}: ${form.name}`,
      `${t.mail.email}: ${form.email}`,
      `${t.mail.phone}: ${form.phone}`,
      `${t.mail.branch}: ${form.branch}`,
      "",
      form.message,
    ].join("\n");
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const field =
    "w-full rounded-lg border border-line bg-paper px-4 py-3 text-sm text-ink placeholder:text-muted focus:border-ink focus:outline-none";

  return (
    <form onSubmit={submit} className="space-y-4">
      <p className="text-sm text-muted">{t.intro}</p>
      <div>
        <label htmlFor="cf-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-ink">
          {t.name}<span className="text-brand">*</span>
        </label>
        <input
          id="cf-name"
          required
          value={form.name}
          onChange={set("name")}
          placeholder={t.namePlaceholder}
          autoComplete="name"
          maxLength={100}
          className={field}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-ink">
            {t.email}<span className="text-brand">*</span>
          </label>
          <input
            id="cf-email"
            type="email"
            required
            value={form.email}
            onChange={set("email")}
            placeholder={t.emailPlaceholder}
            autoComplete="email"
            maxLength={254}
            className={field}
          />
        </div>
        <div>
          <label htmlFor="cf-phone" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-ink">
            {t.phone}<span className="text-brand">*</span>
          </label>
          <input
            id="cf-phone"
            type="tel"
            required
            value={form.phone}
            onChange={set("phone")}
            placeholder={t.phonePlaceholder}
            autoComplete="tel"
            inputMode="tel"
            pattern="\+?[0-9]{9,14}"
            title={t.phoneTitle}
            maxLength={15}
            className={field}
          />
        </div>
      </div>
      <div>
        <label htmlFor="cf-branch" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-ink">
          {t.branch}<span className="text-brand">*</span>
        </label>
        <span className="relative block">
          <select
            id="cf-branch"
            required
            value={form.branch}
            onChange={set("branch")}
            className={`${field} appearance-none pr-10`}
          >
            <option value="" disabled>
              {t.branchPlaceholder}
            </option>
            <option>KL &amp; Selangor</option>
            <option>Kuching</option>
            <option>Bintulu</option>
          </select>
          <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        </span>
      </div>
      <div>
        <label htmlFor="cf-message" className="mb-1.5 block text-xs font-semibold uppercase tracking-[0.08em] text-ink">
          {t.message}<span className="text-brand">*</span>
        </label>
        <textarea
          id="cf-message"
          required
          rows={4}
          value={form.message}
          onChange={set("message")}
          placeholder={t.messagePlaceholder}
          maxLength={2000}
          className={field}
        />
      </div>
      <button
        type="submit"
        className="w-full rounded-lg bg-brand px-8 py-3.5 text-[15px] font-semibold text-white transition-colors hover:bg-brand-deep sm:w-auto"
      >
        {t.submit}
      </button>
    </form>
  );
}
