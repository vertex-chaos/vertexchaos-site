"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { site } from "@/lib/site";
import { ButtonLink } from "./button";
import { Logo } from "./logo";

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md supports-[not(backdrop-filter:blur(0))]:bg-bg">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 sm:px-6">
        <a href="/" className="-my-1 rounded-sm py-1.5" aria-label={`${site.name}, home`}>
          <Logo />
        </a>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {site.nav.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="rounded-md px-3 py-2 text-sm text-fg-muted transition-colors hover:text-fg">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <ButtonLink href={site.cta.href} size="sm" className="hidden sm:inline-flex">
            {site.cta.label}
          </ButtonLink>

          <Dialog.Root open={open} onOpenChange={setOpen}>
            <Dialog.Trigger
              className="grid h-9 w-9 place-items-center rounded-md border border-line text-fg-muted hover:text-fg md:hidden"
              aria-label="Open menu"
            >
              <Menu size={18} aria-hidden="true" />
            </Dialog.Trigger>
            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm" />
              <Dialog.Content
                className="fixed inset-x-0 top-0 z-50 border-b border-line bg-bg px-5 pb-6 pt-4 shadow-2xl"
                aria-describedby={undefined}
              >
                <div className="flex h-8 items-center justify-between">
                  <Dialog.Title className="font-mono text-sm text-fg-subtle">Menu</Dialog.Title>
                  <Dialog.Close className="grid h-9 w-9 place-items-center rounded-md border border-line text-fg-muted hover:text-fg" aria-label="Close menu">
                    <X size={18} aria-hidden="true" />
                  </Dialog.Close>
                </div>
                <nav aria-label="Mobile" className="mt-4">
                  <ul>
                    {site.nav.map((n) => (
                      <li key={n.href} className="border-b border-line">
                        <a href={n.href} onClick={() => setOpen(false)} className="block py-3.5 text-base text-fg">
                          {n.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
                <ButtonLink href={site.cta.href} size="lg" className="mt-6 w-full" onClick={() => setOpen(false)}>
                  {site.cta.label}
                </ButtonLink>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>
      </div>

      {/* Without JavaScript the menu button can't open, so show the links inline on small screens. */}
      <noscript>
        <nav aria-label="Main (no script)" className="border-t border-line md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-wrap gap-x-4 gap-y-1 px-5 py-2 text-sm">
            {site.nav.map((n) => (
              <li key={n.href}><a href={n.href} className="text-fg-muted">{n.label}</a></li>
            ))}
            <li><a href={site.cta.href} className="text-brand">{site.cta.label}</a></li>
          </ul>
        </nav>
      </noscript>
    </header>
  );
}
