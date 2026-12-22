import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

const links = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how" },
  { label: "Contact", href: "/#contact" },
  { label: "Terms", to: "/terms" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function closeMenu() {
    setOpen(false);
  }

  async function handleLogout() {
    await logout();
    closeMenu();
    navigate("/");
  }

  function renderNavItem(link, className, onClick) {
    if (link.to) {
      return (
        <Link key={link.to} to={link.to} className={className} onClick={onClick}>
          {link.label}
        </Link>
      );
    }

    return (
      <a key={link.href} href={link.href} className={className} onClick={onClick}>
        {link.label}
      </a>
    );
  }

  return (
    <header className="sticky top-0 z-20 border-b border-rose-100 bg-white/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between">
        <Link to="/" className="text-xl font-bold text-brand-700">
          Friendlies
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          {links.map((link) =>
            renderNavItem(
              link,
              "text-slate-600 hover:text-brand-700"
            )
          )}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-slate-600">Hi, {user.name}</span>
              <Button as={Link} to="/dashboard" variant="ghost">
                Dashboard
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                Log out
              </Button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">
                Log in
              </Button>
              <Button as={Link} to="/register">
                Get started
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="min-h-11 rounded-lg px-4 font-semibold text-slate-700 hover:bg-brand-50 md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-rose-100 bg-white md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {links.map((link) =>
              renderNavItem(
                link,
                "rounded-lg px-3 py-3 text-base text-slate-700 hover:bg-brand-50",
                closeMenu
              )
            )}

            <div className="mt-2 flex flex-col gap-2">
              {user ? (
                <>
                  <p className="px-3 text-sm text-slate-600">
                    Signed in as {user.name}
                  </p>
                  <Button
                    as={Link}
                    to="/dashboard"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Dashboard
                  </Button>
                  <Button onClick={handleLogout}>Log out</Button>
                </>
              ) : (
                <>
                  <Button
                    as={Link}
                    to="/login"
                    variant="outline"
                    onClick={closeMenu}
                  >
                    Log in
                  </Button>
                  <Button as={Link} to="/register" onClick={closeMenu}>
                    Get started
                  </Button>
                </>
              )}
            </div>
          </Container>
        </div>
      )}
    </header>
  );
}
