import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { CartIcon, ChevronDownIcon, CloseIcon, HeartIcon, MenuIcon, SearchIcon, UserIcon } from "./Icons";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

const links = [
  { to: "/", label: "Home", end: true },
  { to: "/products", label: "Products" },
  { to: "/categories", label: "Categories" },
  { to: "/brands", label: "Brands" },
];

function SearchBar({ onDone, className = "" }) {
  const [value, setValue] = useState("");
  const navigate = useNavigate();

  const submit = (e) => {
    e.preventDefault();
    const keyword = value.trim();
    navigate(keyword ? `/products?keyword=${encodeURIComponent(keyword)}` : "/products");
    setValue("");
    onDone?.();
  };

  return (
    <form onSubmit={submit} role="search" className={`relative ${className}`}>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search for products..."
        aria-label="Search products"
        className="input !rounded-full !py-2.5 !pl-4 !pr-12"
      />
      <button type="submit" aria-label="Search" className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-brand-500 p-2 text-white hover:bg-brand-600">
        <SearchIcon className="h-4 w-4" />
      </button>
    </form>
  );
}

const navClass = ({ isActive }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? "bg-brand-50 text-brand-700" : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"}`;

export default function Navbar() {
  const { isAuthenticated, user, logout } = useAuth();
  const { cart } = useCart();
  const { count: wishCount } = useWishlist();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const userRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => userRef.current && !userRef.current.contains(e.target) && setUserOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const handleLogout = () => {
    logout();
    setUserOpen(false);
    setMenuOpen(false);
    toast.success("Logged out");
    navigate("/");
  };

  const badge = (n) =>
    n > 0 && (
      <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand-500 px-1 text-[11px] font-bold text-white">
        {n > 99 ? "99+" : n}
      </span>
    );

  const iconBtn = "relative rounded-full p-2.5 text-gray-600 transition hover:bg-gray-100 hover:text-brand-600";

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center gap-3 lg:gap-6">
        <button className="rounded-lg p-2 text-gray-700 hover:bg-gray-100 lg:hidden" onClick={() => setMenuOpen((o) => !o)} aria-label="Toggle menu" aria-expanded={menuOpen}>
          {menuOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-gray-900">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white"><CartIcon className="h-5 w-5" /></span>
          <span>Fresh<span className="text-brand-500">Cart</span></span>
        </Link>

        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Main">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={navClass}>{l.label}</NavLink>)}
        </nav>

        <SearchBar className="mx-auto hidden w-full max-w-md md:block" />

        <div className="ml-auto flex items-center gap-1 md:ml-0">
          <Link to="/wishlist" className={iconBtn} aria-label={`Wishlist (${wishCount})`}>
            <HeartIcon />
            {isAuthenticated && badge(wishCount)}
          </Link>
          <Link to="/cart" className={iconBtn} aria-label={`Cart (${cart.count})`}>
            <CartIcon />
            {isAuthenticated && badge(cart.count)}
          </Link>

          {isAuthenticated ? (
            <div className="relative" ref={userRef}>
              <button onClick={() => setUserOpen((o) => !o)} className="flex items-center gap-1.5 rounded-full py-1.5 pl-1.5 pr-2.5 hover:bg-gray-100" aria-haspopup="menu" aria-expanded={userOpen}>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                  {(user?.name || "U").charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-24 truncate text-sm font-medium sm:block">{user?.name?.split(" ")[0]}</span>
                <ChevronDownIcon className="h-4 w-4 text-gray-500" />
              </button>
              {userOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-52 overflow-hidden rounded-xl border border-gray-100 bg-white py-1 shadow-lg">
                  <div className="border-b border-gray-100 px-4 py-2">
                    <p className="truncate text-sm font-semibold">{user?.name}</p>
                    <p className="truncate text-xs text-gray-500">{user?.email}</p>
                  </div>
                  {[
                    ["/profile", "My profile"],
                    ["/allorders", "My orders"],
                    ["/addresses", "Addresses"],
                    ["/wishlist", "Wishlist"],
                    ["/change-password", "Change password"],
                  ].map(([to, label]) => (
                    <Link key={to} to={to} role="menuitem" onClick={() => setUserOpen(false)} className="block px-4 py-2 text-sm text-gray-700 hover:bg-brand-50 hover:text-brand-700">
                      {label}
                    </Link>
                  ))}
                  <button role="menuitem" onClick={handleLogout} className="block w-full border-t border-gray-100 px-4 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50">
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="ml-1 flex items-center gap-2">
              <Link to="/login" className="btn-ghost hidden sm:inline-flex"><UserIcon className="h-4 w-4" />Log in</Link>
              <Link to="/register" className="btn-primary !px-3.5 !py-2">Sign up</Link>
            </div>
          )}
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-gray-100 bg-white px-4 pb-4 pt-3 lg:hidden">
          <SearchBar className="mb-3 md:hidden" onDone={() => setMenuOpen(false)} />
          <nav className="grid gap-1" aria-label="Mobile">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={navClass} onClick={() => setMenuOpen(false)}>{l.label}</NavLink>
            ))}
            {!isAuthenticated && (
              <NavLink to="/login" className={navClass} onClick={() => setMenuOpen(false)}>Log in</NavLink>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
