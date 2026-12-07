"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ShieldCheck } from "lucide-react";

const LINKS = [
  { href: "/", label: "Dashboard" },
  { href: "/projects/new", label: "New Review" },
  { href: "/learn", label: "Learn Phases" },
  { href: "/labs", label: "Hands-on Labs" },
  { href: "/checklists", label: "PDF Checklists" },
  { href: "/playbook", label: "Playbook" },
  { href: "/glossary", label: "Glossary" },
];

export function Nav() {
  return <NavBar path={usePathname()} />;
}

/** Static version used as the Suspense fallback during prerender. */
export function NavBar({ path }: { path: string }) {
  const active = (href: string) => (href === "/" ? path === "/" || (path.startsWith("/projects") && path !== "/projects/new") : path.startsWith(href));
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            Agentic AI <span className="text-indigo-600">Quality Review</span>
          </span>
        </Link>
        <nav className="flex flex-wrap gap-1">
          {LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                active(l.href) ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
