"use client";

import Script from "next/script";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { services } from "@/lib/services";
import { propertyTypeOptions } from "@/lib/quote-schema";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: {
        sitekey: string;
        callback: (token: string) => void;
        "expired-callback": () => void;
        "error-callback": () => void;
        theme: "light";
      }) => string;
      remove: (widgetId: string) => void;
    };
  }
}

type FormValues = {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  propertyType: string;
  services: string[];
  details: string;
  website: string;
};

const initialValues: FormValues = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  propertyType: "",
  services: [],
  details: "",
  website: "",
};

export function QuoteForm() {
  const [values, setValues] = useState(initialValues);
  const [token, setToken] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const widgetRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  const renderTurnstile = useCallback(() => {
    if (!siteKey || !window.turnstile || !widgetRef.current || widgetIdRef.current) return;
    widgetIdRef.current = window.turnstile.render(widgetRef.current, {
      sitekey: siteKey,
      theme: "light",
      callback: (value) => setToken(value),
      "expired-callback": () => setToken(""),
      "error-callback": () => {
        setToken("");
        setMessage("The spam check could not load. Refresh the page and try again.");
      },
    });
  }, [siteKey]);

  useEffect(() => {
    renderTurnstile();
    return () => {
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [renderTurnstile]);

  function updateField<K extends keyof FormValues>(field: K, value: FormValues[K]) {
    setValues((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: "" }));
  }

  function toggleService(slug: string) {
    setValues((current) => ({
      ...current,
      services: current.services.includes(slug)
        ? current.services.filter((item) => item !== slug)
        : [...current.services, slug],
    }));
    setFieldErrors((current) => ({ ...current, services: "" }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setMessage("");
    setFieldErrors({});

    try {
      const response = await fetch("/api/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, turnstileToken: token }),
      });
      const result = (await response.json()) as {
        success?: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !result.success) {
        setStatus("error");
        setFieldErrors(result.errors ?? {});
        setMessage(result.message ?? "Your request could not be sent. Please review the form and try again.");
        if (result.errors && Object.keys(result.errors).length > 0) {
          const firstInvalid = Object.keys(result.errors)[0];
          document.getElementById(firstInvalid)?.focus();
        }
        return;
      }

      setStatus("success");
      setValues(initialValues);
      setToken("");
      setMessage(result.message ?? "Thank you. Your quote request has been received.");
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
        renderTurnstile();
      }
    } catch {
      setStatus("error");
      setMessage("Your request could not be sent right now. Please try again in a moment.");
    }
  }

  return (
    <>
      {siteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
          strategy="afterInteractive"
          onReady={renderTurnstile}
        />
      )}
      <form className="quote-form" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <label className="form-field">
            <span>Full Name <span className="required-mark">*</span></span>
            <input id="fullName" name="fullName" autoComplete="name" required maxLength={100} value={values.fullName} onChange={(event) => updateField("fullName", event.target.value)} placeholder="e.g. Jordan Smith" aria-invalid={Boolean(fieldErrors.fullName)} aria-describedby={fieldErrors.fullName ? "fullName-error" : undefined} />
            {fieldErrors.fullName && <span className="field-error" id="fullName-error">{fieldErrors.fullName}</span>}
          </label>
          <label className="form-field">
            <span>Phone Number <span className="required-mark">*</span></span>
            <input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required maxLength={30} value={values.phone} onChange={(event) => updateField("phone", event.target.value)} placeholder="(555) 000-0000" aria-invalid={Boolean(fieldErrors.phone)} aria-describedby={fieldErrors.phone ? "phone-error" : undefined} />
            {fieldErrors.phone && <span className="field-error" id="phone-error">{fieldErrors.phone}</span>}
          </label>
          <label className="form-field">
            <span>Email Address <span className="required-mark">*</span></span>
            <input id="email" name="email" type="email" inputMode="email" autoComplete="email" spellCheck={false} required maxLength={254} value={values.email} onChange={(event) => updateField("email", event.target.value)} placeholder="you@example.com" aria-invalid={Boolean(fieldErrors.email)} aria-describedby={fieldErrors.email ? "email-error" : undefined} />
            {fieldErrors.email && <span className="field-error" id="email-error">{fieldErrors.email}</span>}
          </label>
          <label className="form-field">
            <span>Property Address <span className="required-mark">*</span></span>
            <input id="address" name="address" autoComplete="street-address" required maxLength={200} value={values.address} onChange={(event) => updateField("address", event.target.value)} placeholder="Street address, city, ZIP" aria-invalid={Boolean(fieldErrors.address)} aria-describedby={fieldErrors.address ? "address-error" : undefined} />
            {fieldErrors.address && <span className="field-error" id="address-error">{fieldErrors.address}</span>}
          </label>
          <label className="form-field">
            <span>Property Type <span className="required-mark">*</span></span>
            <select id="propertyType" name="propertyType" autoComplete="off" required value={values.propertyType} onChange={(event) => updateField("propertyType", event.target.value)} aria-invalid={Boolean(fieldErrors.propertyType)} aria-describedby={fieldErrors.propertyType ? "propertyType-error" : undefined}>
              <option value="" disabled>Select property type</option>
              {propertyTypeOptions.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
            {fieldErrors.propertyType && <span className="field-error" id="propertyType-error">{fieldErrors.propertyType}</span>}
          </label>
        </div>

        <fieldset className="service-choices">
          <legend>Services Requested <span className="required-mark">*</span></legend>
          <div className="choice-grid">
            {services.map((service) => (
              <label className="choice-item" key={service.slug}>
                <input type="checkbox" name="services" value={service.slug} checked={values.services.includes(service.slug)} onChange={() => toggleService(service.slug)} />
                <span className="custom-check" aria-hidden="true" />
                <span>{service.name}</span>
              </label>
            ))}
          </div>
          {fieldErrors.services && <span className="field-error" id="services-error">{fieldErrors.services}</span>}
        </fieldset>

        <label className="form-field">
          <span>Project Details <span className="optional-mark">OPTIONAL</span></span>
          <textarea id="details" name="details" maxLength={2000} rows={4} value={values.details} onChange={(event) => updateField("details", event.target.value)} placeholder="Tell us a little about your home and what you have in mind…" />
        </label>

        <label className="honeypot" aria-hidden="true">
          Leave this field empty
          <input name="website" tabIndex={-1} autoComplete="off" value={values.website} onChange={(event) => updateField("website", event.target.value)} />
        </label>

        {siteKey ? (
          <div className="turnstile-wrap">
            <div ref={widgetRef} />
            {fieldErrors.turnstileToken && <span className="field-error">{fieldErrors.turnstileToken}</span>}
          </div>
        ) : (
          <p className="form-config-note">The quote form is awaiting delivery and spam-protection configuration.</p>
        )}

        <button className="button button-navy form-submit" type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Sending Request…" : "Request My Complimentary Quote"}
          <ArrowRight size={16} aria-hidden="true" />
        </button>
        <p className={`form-message${status === "success" ? " is-success" : status === "error" ? " is-error" : ""}`} role="status" aria-live="polite">
          {status === "success" && <CheckCircle2 size={17} aria-hidden="true" />}
          {message}
        </p>
        <p className="form-privacy">Your request details will be emailed to Caldwell&apos;s Exteriors and may also be sent by SMS for follow-up.</p>
      </form>
    </>
  );
}
