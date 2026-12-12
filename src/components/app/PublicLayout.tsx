import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "./Logo";
import { useSession } from "@/hooks/use-auth";

export function PublicHeader() {
  const { user, ready } = useSession();
  const [open, setOpen] = useState(false);
  const links = [
    { to: "/scholarships", label: "Scholarships" },
    { to: "/", hash: "how", label: "How it works" },
    { to: "/", hash: "faq", label: "FAQ" },
  ] as const;
  return (
    <header className="sticky top-0 z-40 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
        <Link to="/" aria-label="ScholarSmart home">
          <Logo />
        </Link>
        <nav className="hidden items-center gap-6 text-sm font-medium md:flex" aria-label="Main">
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              {...("hash" in l ? { hash: l.hash } : {})}
              className="text-muted-foreground hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {ready && user ? (
            <Button asChild>
              <Link to="/dashboard">My dashboard</Link>
            </Button>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link to="/auth" search={{ mode: "login" }}>
                  Login
                </Link>
              </Button>
              <Button asChild>
                <Link to="/auth" search={{ mode: "register" }}>
                  Register
                </Link>
              </Button>
            </>
          )}
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <div className="space-y-2 border-t px-4 py-4 md:hidden">
          {links.map((l) => (
            <Link
              key={l.label}
              to={l.to}
              {...("hash" in l ? { hash: l.hash } : {})}
              onClick={() => setOpen(false)}
              className="block py-1 font-medium"
            >
              {l.label}
            </Link>
          ))}
          <div className="flex gap-2 pt-2">
            {user ? (
              <Button className="flex-1" asChild>
                <Link to="/dashboard">My dashboard</Link>
              </Button>
            ) : (
              <>
                <Button variant="outline" className="flex-1" asChild>
                  <Link to="/auth" search={{ mode: "login" }}>
                    Login
                  </Link>
                </Button>
                <Button className="flex-1" asChild>
                  <Link to="/auth" search={{ mode: "register" }}>
                    Register
                  </Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export function PublicFooter() {
  return (
    <footer className="bg-navy text-navy-foreground">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-3 max-w-sm text-sm opacity-75">
            An AI-driven portal that helps students discover scholarships, check eligibility and
            track applications. Recommendations are guidance only and never guarantee selection or
            funding.
          </p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">Explore</h3>
          <ul className="space-y-2 text-sm opacity-80">
            <li>
              <Link to="/scholarships">Scholarship directory</Link>
            </li>
            <li>
              <Link to="/auth" search={{ mode: "register" }}>
                Create account
              </Link>
            </li>
            <li>
              <Link to="/auth" search={{ mode: "login" }}>
                Login
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-semibold">Good to know</h3>
          <ul className="space-y-2 text-sm opacity-80">
            <li>Always apply on official websites</li>
            <li>Listings marked “Demo” are sample data</li>
            <li>Your documents stay private</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-sidebar-border py-4 text-center text-xs opacity-60">
        © {new Date().getFullYear()} ScholarSmart. All rights reserved.
      </div>
    </footer>
  );
}

export function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}
