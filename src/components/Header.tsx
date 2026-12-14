import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, Phone, UserRound, X } from "lucide-react";
import "./Header.css";

const navItems = [
  { label: "Home", href: "/" },
  { label: "Services", href: "/services" },
  { label: "Courses", href: "/courses" },
  { label: "Universities", href: "/universities" },
  { label: "EM-MAT", href: "/em-mat" },
  { label: "IQ Arena", href: "/iq-arena", highlight: true },
  { label: "Book-Session", href: "/session" },
  { label: "Explore", href: "/explore" },
  { label: "About Us", href: "/about" },
];

type HeaderProps = {
  /** Keep the approved Home treatment: transparent over the hero, solid after scrolling. */
  transparentOnHome?: boolean;
};

const Header = ({ transparentOnHome = false }: HeaderProps) => {
  const location = useLocation();
  const isHome = transparentOnHome && location.pathname === "/";
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [solid, setSolid] = useState(!isHome);
  const accountPath = isLoggedIn ? "/accountpage" : "/Auth";

  useEffect(() => {
    setIsLoggedIn(Boolean(localStorage.getItem("token")));
  }, [location.pathname]);

  useEffect(() => {
    if (!isHome) {
      setSolid(true);
      return;
    }

    const onScroll = () => setSolid(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [menuOpen]);

  const isActive = (href: string) => href === "/"
    ? location.pathname === "/"
    : location.pathname === href || location.pathname.startsWith(`${href}/`);

  return (
    <>
      <header className={`em-site-header${isHome ? " em-home-header" : ""}${solid ? " is-solid" : ""}`}>
        <div className="em-header-inner">
          <Link to="/" className="em-brand" aria-label="Educate Me home">
            <img src="/home-design/logo.png" alt="" />
            <span>Educate Me</span>
          </Link>

          <nav className="em-desktop-nav" aria-label="Main navigation">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className={`${item.highlight ? "em-iq-link" : ""}${isActive(item.href) ? " is-active" : ""}`}
              >
                {item.label}
                {item.highlight && <span className="em-nav-dot" aria-label="New" />}
              </Link>
            ))}
          </nav>

          <div className="em-header-actions">
            <a className="em-phone-link" href="tel:+917974163158" aria-label="Call Educate Me at 79741 63158">
              <Phone aria-hidden="true" />
              <span>79741 63158</span>
            </a>
            <Link className="em-account-link" to={accountPath}>
              {isLoggedIn ? <><UserRound aria-hidden="true" /><span>My account</span></> : <span>Student login</span>}
            </Link>
            <button
              className="em-menu-button"
              type="button"
              aria-label={menuOpen ? "Close navigation" : "Open navigation"}
              aria-controls="em-mobile-navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </div>
      </header>

      <div className={`em-mobile-drawer${menuOpen ? " is-open" : ""}`} aria-hidden={!menuOpen}>
        <button
          className="em-drawer-scrim"
          type="button"
          aria-label="Close navigation"
          tabIndex={menuOpen ? 0 : -1}
          onClick={() => setMenuOpen(false)}
        />
        <aside className="em-drawer-panel" id="em-mobile-navigation" aria-label="Mobile navigation">
          <div className="em-drawer-top">
            <Link to="/" className="em-brand" onClick={() => setMenuOpen(false)}>
              <img src="/home-design/logo.png" alt="" />
              <span>Educate Me</span>
            </Link>
            <button className="em-menu-button" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)}>
              <X aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile navigation">
            {navItems.map((item) => (
              <Link
                key={item.label}
                to={item.href}
                className={`${item.highlight ? "em-iq-link" : ""}${isActive(item.href) ? " is-active" : ""}`}
                onClick={() => setMenuOpen(false)}
              >
                <span>{item.label}</span>
                {item.highlight && <span className="em-new-badge">New</span>}
              </Link>
            ))}
            <Link to={accountPath} onClick={() => setMenuOpen(false)}>
              {isLoggedIn ? "My account" : "Student login"}
            </Link>
          </nav>
          <div className="em-drawer-actions">
            <a className="em-drawer-call" href="tel:+917974163158"><Phone aria-hidden="true" />Call 79741 63158</a>
            <Link className="em-drawer-book" to="/session" onClick={() => setMenuOpen(false)}>Book free session</Link>
          </div>
        </aside>
      </div>
    </>
  );
};

export default Header;
