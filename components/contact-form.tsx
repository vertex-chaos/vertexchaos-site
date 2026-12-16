"use client";

import { useEffect, useRef, useState } from "react";
import { serviceCategories } from "@/lib/services";
import { LIMITS, formspreeError, serviceFromSearch } from "@/lib/form";
import { site } from "@/lib/site";
import { buttonStyles } from "./button";

const field =
  "mt-2 block w-full rounded-md border border-line bg-surface-2 px-3.5 py-2.5 text-[15px] text-fg placeholder:text-fg-subtle transition-colors hover:border-line-strong focus:border-brand focus:outline-none focus-visible:outline-2 focus-visible:outline-brand";
const TIMEOUT_MS = 15000;

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const successRef = useRef<HTMLDivElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  const action = `https://formspree.io/f/${site.formspreeId}`;

  // Preselect a package from ?service=<id>; unknown ids are ignored. The select is
  // uncontrolled, so this is a DOM write after hydration rather than a state update.
  useEffect(() => {
    const id = serviceFromSearch(window.location.search);
    if (id && selectRef.current) selectRef.current.value = id;
  }, []);

  useEffect(() => {
    if (status === "sent") successRef.current?.focus();
  }, [status]);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return; // guard against double submit
    setStatus("sending");
    setError("");

    const data = new FormData(e.currentTarget);
    const service = String(data.get("service") ?? "");
    const pkg = serviceCategories.flatMap((c) => c.packages).find((p) => p.id === service);
    data.set("package", pkg ? pkg.title : service === "other" ? "Something else" : "Not specified");

    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(action, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
        signal: ctrl.signal,
      });
      if (res.ok) {
        setStatus("sent");
        return;
      }
      setError(formspreeError(await res.json().catch(() => null)));
      setStatus("error");
    } catch {
      setError(
        ctrl.signal.aborted
          ? "The form service took too long to respond. Please try again, or message us on Upwork."
          : "Couldn't reach the form service. Check your connection, or message us on Upwork.",
      );
      setStatus("error");
    } finally {
      clearTimeout(timer);
    }
  }

  if (status === "sent") {
    return (
      <div ref={successRef} tabIndex={-1} role="status" className="rounded-lg border border-brand/40 bg-brand/5 p-8 focus:outline-none">
        <p className="font-mono text-xs uppercase tracking-wider text-brand">Sent</p>
        <h3 className="mt-2 text-xl font-medium text-fg">Thanks, we have your message.</h3>
        <p className="mt-2 text-fg-muted">You&apos;ll get a reply by email.</p>
      </div>
    );
  }

  return (
    // action/method make the form work without JavaScript (Formspree shows its own confirmation page).
    <form action={action} method="POST" onSubmit={onSubmit} className="space-y-5">
      <input type="hidden" name="_subject" value="New inquiry via vertexchaos.com" />
      {/* Honeypot: hidden from people and assistive tech; bots that fill it are dropped by Formspree. */}
      <div aria-hidden="true" hidden>
        <label htmlFor="_gotcha">Leave empty</label>
        <input id="_gotcha" name="_gotcha" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="text-sm text-fg">Name</label>
          <input id="name" name="name" type="text" required maxLength={LIMITS.name} autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="email" className="text-sm text-fg">Email</label>
          <input
            id="email" name="email" type="email" required maxLength={LIMITS.email}
            autoComplete="email" inputMode="email" spellCheck={false} className={field}
          />
        </div>
      </div>

      <div>
        <label htmlFor="service" className="text-sm text-fg">
          Package <span className="text-fg-subtle">(optional)</span>
        </label>
        <select id="service" name="service" ref={selectRef} defaultValue="" className={field}>
          <option value="">Not sure yet</option>
          {serviceCategories.map((cat) => (
            <optgroup key={cat.id} label={cat.title}>
              {cat.packages.map((p) => (
                <option key={p.id} value={p.id}>{p.title}</option>
              ))}
            </optgroup>
          ))}
          <optgroup label="Other">
            <option value="other">Something else</option>
          </optgroup>
        </select>
      </div>

      <div>
        <label htmlFor="message" className="text-sm text-fg">What&apos;s going on?</label>
        <textarea
          id="message" name="message" required rows={5} maxLength={LIMITS.message}
          placeholder="What are you running, and what is going wrong? Rough user and server counts help."
          className={`${field} resize-y`}
        />
      </div>

      {status === "error" && (
        <p role="alert" className="rounded-md border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          {error}{" "}
          <a href={site.links.upwork} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">Message us on Upwork<span className="sr-only"> (opens in a new tab)</span></a>
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <button type="submit" disabled={status === "sending"} className={buttonStyles({ size: "lg" })}>
          {status === "sending" ? "Sending…" : "Send message"}
        </button>
        <p className="text-xs text-fg-subtle">
          Sent via Formspree. See the <a href="/privacy" className="underline underline-offset-2 hover:text-fg">privacy policy</a>.
        </p>
      </div>
    </form>
  );
}
