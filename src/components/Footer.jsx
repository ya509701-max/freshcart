import { Link } from "react-router-dom";
import { CartIcon } from "./Icons";

const groups = [
  { title: "Shop", links: [["/products", "All products"], ["/categories", "Categories"], ["/brands", "Brands"]] },
  { title: "Account", links: [["/profile", "My profile"], ["/allorders", "My orders"], ["/wishlist", "Wishlist"], ["/addresses", "Addresses"]] },
  { title: "Help", links: [["/cart", "Cart"], ["/login", "Log in"], ["/register", "Create account"], ["/forgot-password", "Forgot password"]] },
];

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-gray-200 bg-white">
      <div className="container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link to="/" className="flex items-center gap-2 text-xl font-extrabold text-gray-900">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-500 text-white"><CartIcon className="h-5 w-5" /></span>
            Fresh<span className="text-brand-500">Cart</span>
          </Link>
          <p className="mt-4 max-w-xs text-sm text-gray-500">
            Shop fashion, electronics, home and more. Pay on delivery or securely online.
          </p>
          <div className="mt-4 flex gap-2 text-xs font-semibold text-gray-600">
            <span className="rounded-md border border-gray-200 px-2.5 py-1">Cash on delivery</span>
            <span className="rounded-md border border-gray-200 px-2.5 py-1">Stripe</span>
          </div>
        </div>
        {groups.map((g) => (
          <div key={g.title}>
            <h3 className="font-semibold text-gray-900">{g.title}</h3>
            <ul className="mt-4 space-y-2 text-sm">
              {g.links.map(([to, label]) => (
                <li key={to}><Link to={to} className="text-gray-500 hover:text-brand-600">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-gray-100 py-5 text-center text-xs text-gray-500">
        © {new Date().getFullYear()} FreshCart. Built with React and the Route E-Commerce API.
      </div>
    </footer>
  );
}
