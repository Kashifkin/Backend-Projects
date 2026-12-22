import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../utils/format";
import ProductGrid from "../components/ProductGrid";
import ProductImage from "../components/ProductImage";
import Loader from "../components/Loader";
import Notice from "../components/Notice";

const categories = [
  { name: "Audio", emoji: "🎧", search: "headphones" },
  { name: "Shoes", emoji: "👟", search: "shoes" },
  { name: "Kitchen", emoji: "☕", search: "mug" },
  { name: "Eyewear", emoji: "🕶️", search: "sunglasses" },
  { name: "Bags", emoji: "🎒", search: "backpack" },
  { name: "Lighting", emoji: "💡", search: "lamp" },
];

const filters = [
  { id: "all", label: "All", test: () => true },
  { id: "low", label: "Under $50", test: (p) => Number(p.price) < 50 },
  { id: "high", label: "$50 and up", test: (p) => Number(p.price) >= 50 },
];

const perks = [
  { icon: "🚚", title: "Free delivery", text: "On orders over $50" },
  { icon: "↩️", title: "Easy returns", text: "Within 30 days" },
  { icon: "🔒", title: "Secure payment", text: "Your details stay private" },
];

const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2f55d4]";
const wrap = "mx-auto max-w-6xl px-4";

function Home() {
  const { products, loading, usingPlaceholder } = useProducts();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");

  const handleSearch = (e) => {
    e.preventDefault();
    const text = query.trim();
    navigate(text ? `/products?search=${encodeURIComponent(text)}` : "/products");
  };

  const active = filters.find((f) => f.id === filter);
  const visible = products.filter(active.test).slice(0, 8);
  const [spotlight, ...rest] = products;
  const sidePicks = rest.slice(0, 2);

  return (
    <div className="pb-12 text-[#1f2a44]">
      {/* Greeting, search, categories */}
      <section className="bg-[#eef1f8]">
        <div className={`${wrap} py-5`}>
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-lg font-bold sm:text-xl">
                {user ? `Hi ${user.username}, what do you need?` : "What do you need today?"}
              </h1>
              <p className="text-sm text-slate-600">Free delivery on orders over $50.</p>
            </div>

            <form onSubmit={handleSearch} role="search" className="flex w-full gap-2 md:max-w-md">
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
                className={`min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-base sm:text-sm ${focus}`}
              />
              <button type="submit" className={`rounded-lg bg-[#2f55d4] px-4 text-sm font-semibold text-white hover:bg-[#2545b5] ${focus}`}>
                Search
              </button>
            </form>
          </div>

          <nav aria-label="Categories" className="mt-4 flex gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-6">
            {categories.map((c) => (
              <Link
                key={c.name}
                to={`/products?search=${c.search}`}
                className={`flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-medium hover:bg-[#1f2a44] hover:text-white ${focus}`}
              >
                <span aria-hidden="true">{c.emoji}</span>
                {c.name}
              </Link>
            ))}
          </nav>
        </div>
      </section>

      {/* Spotlight */}
      {!loading && spotlight && (
        <section className={`${wrap} pt-5`}>
          <div className="grid gap-3 md:grid-cols-3">
            <Link
              to={`/products/${spotlight.id}`}
              className={`grid grid-cols-[1fr_42%] items-center gap-3 rounded-2xl bg-[#1f2a44] p-4 text-white sm:p-6 md:col-span-2 ${focus}`}
            >
              <div className="min-w-0">
                <p className="text-xs text-slate-300">Today's pick</p>
                <h2 className="mt-1 text-lg font-bold sm:text-2xl">{spotlight.name}</h2>
                <p className="mt-1 text-sm font-semibold text-[#f2b33d]">{formatPrice(spotlight.price)}</p>
                <span className="mt-4 inline-block rounded-lg bg-[#f2b33d] px-4 py-2 text-sm font-semibold text-[#1f2a44]">
                  View product
                </span>
              </div>
              <ProductImage product={spotlight} className="aspect-square w-full rounded-xl text-5xl" />
            </Link>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-1">
              {sidePicks.map((p) => (
                <Link
                  key={p.id}
                  to={`/products/${p.id}`}
                  className={`flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white p-3 hover:border-[#2f55d4] md:flex-row md:items-center ${focus}`}
                >
                  <ProductImage product={p} className="aspect-square w-full rounded-lg text-3xl md:w-20" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{p.name}</p>
                    <p className="text-sm text-slate-600">{formatPrice(p.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products with price filter */}
      <section className={`${wrap} pt-8`}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Browse products</h2>
          <div className="flex gap-1 rounded-lg bg-[#eef1f8] p-1">
            {filters.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                aria-pressed={filter === f.id}
                className={`rounded-md px-3 py-1.5 text-sm font-medium ${filter === f.id ? "bg-white shadow-sm" : "text-slate-600"} ${focus}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <Loader text="Loading products..." />
        ) : (
          <>
            {usingPlaceholder && <Notice />}
            {visible.length > 0 ? (
              <ProductGrid products={visible} />
            ) : (
              <p className="rounded-lg bg-[#eef1f8] p-6 text-center text-sm">
                No products in this price range. Choose "All" to see everything.
              </p>
            )}
          </>
        )}

        <Link to="/products" className={`mt-5 block rounded-lg border border-[#1f2a44] py-2.5 text-center text-sm font-semibold hover:bg-[#1f2a44] hover:text-white sm:mx-auto sm:w-64 ${focus}`}>
          See all products
        </Link>
      </section>

      {/* Shopping info */}
      <section className={`${wrap} pt-10`}>
        <ul className="divide-y divide-slate-200 border-y border-slate-200 sm:grid sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {perks.map((p) => (
            <li key={p.title} className="flex items-center gap-3 py-3 sm:px-4">
              <span aria-hidden="true" className="text-xl">{p.icon}</span>
              <div>
                <p className="text-sm font-semibold">{p.title}</p>
                <p className="text-xs text-slate-500">{p.text}</p>
              </div>
            </li>
          ))}
        </ul>

        {!user && (
          <div className="mt-6 flex flex-col gap-3 rounded-2xl bg-[#eef1f8] p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm font-medium">Create a free account to check out faster.</p>
            <div className="flex gap-2">
              <Link to="/register" className={`flex-1 rounded-lg bg-[#2f55d4] px-4 py-2 text-center text-sm font-semibold text-white ${focus}`}>
                Create account
              </Link>
              <Link to="/login" className={`flex-1 rounded-lg bg-white px-4 py-2 text-center text-sm font-semibold ${focus}`}>
                Log in
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

export default Home;