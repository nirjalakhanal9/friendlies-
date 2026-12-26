import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Container from "./Container";
import Button from "../ui/Button";
import { useAuth } from "../../hooks/useAuth";

const links = [
  { label: "Features", href: "/#features" },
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

  const navClass = "text-sm text-[#686963] transition hover:text-[#a45b4c]";

  return (
    <header className="sticky top-0 z-20 border-b border-[#e5e2da] bg-[#f8f7f4]/95 backdrop-blur">
      <Container className="flex h-[68px] items-center justify-between">
        <Link to="/" className="text-xl font-semibold tracking-tight text-[#292a26]">
          friendlies<span className="text-[#a45b4c]">.</span>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {links.map((link) => renderNavItem(link, navClass))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <span className="text-sm text-[#777970]">{user.name}</span>
              <Button as={Link} to="/profile" variant="ghost">Profile</Button>
              <Button as={Link} to="/dashboard" variant="outline">
                Dashboard
              </Button>
              <button onClick={handleLogout} className={navClass}>Log out</button>
            </>
          ) : (
            <>
              <Button as={Link} to="/login" variant="ghost">Log in</Button>
              <Button as={Link} to="/register">Get started</Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="min-h-10 px-3 text-sm font-medium text-[#42443d] hover:bg-[#eeece5] md:hidden"
          onClick={() => setOpen(!open)}
          aria-expanded={open}
          aria-label={open ? "Close navigation" : "Open navigation"}
        >
          {open ? "Close" : "Menu"}
        </button>
      </Container>

      {open && (
        <div className="border-t border-[#e5e2da] bg-[#f8f7f4] md:hidden">
          <Container className="flex flex-col gap-1 py-3">
            {links.map((link) =>
              renderNavItem(
                link,
                "px-3 py-3 text-sm text-[#55574f] hover:bg-[#eeece5]",
                closeMenu
              )
            )}
            <div className="mt-2 flex flex-col gap-2 border-t border-[#e5e2da] pt-3">
              {user ? (
                <>
                  <p className="px-3 text-sm text-[#777970]">Signed in as {user.name}</p>
                  <Button as={Link} to="/profile" variant="ghost" onClick={closeMenu}>Profile</Button>
                  <Button as={Link} to="/dashboard" variant="outline" onClick={closeMenu}>
                    Dashboard
                  </Button>
                  <Button onClick={handleLogout}>Log out</Button>
                </>
              ) : (
                <>
                  <Button as={Link} to="/login" variant="outline" onClick={closeMenu}>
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
