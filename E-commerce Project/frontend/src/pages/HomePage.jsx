import { Link } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import ProductGrid from "../components/ProductGrid";
import Notice from "../components/Notice";

/* ---------- Tiny inline icons (no extra packages needed) ---------- */
function Icon({ size = 16, className = "", children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
const ArrowRight = (p) => (<Icon {...p}><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></Icon>);
const ArrowDownRight = (p) => (<Icon {...p}><path d="M7 7l10 10" /><path d="M17 8v9H8" /></Icon>);
const Check = (p) => (<Icon {...p}><path d="M20 6 9 17l-5-5" /></Icon>);
const Sparkles = (p) => (<Icon {...p}><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /></Icon>);
const Leaf = (p) => (<Icon {...p}><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></Icon>);
const Package = (p) => (<Icon {...p}><path d="M21 8l-9-5-9 5v8l9 5 9-5z" /><path d="M3 8l9 5 9-5" /><path d="M12 13v8" /></Icon>);

/* ---------- Shared button styles ---------- */
const btnPrimary =
  "inline-flex items-center gap-2 rounded-full bg-[#263d30] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#1c2c20]";
const btnSecondary =
  "inline-flex items-center gap-2 rounded-full border border-[#263d30]/25 bg-white/60 px-6 py-3 text-sm font-semibold text-[#263d30] transition hover:bg-white";

/* ---------- Page content ---------- */
// Your API has no category field yet, so each tile links to a product search.
const categories = [
  {
    name: "Home",
    note: "Make room for calm",
    search: "lamp",
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Accessories",
    note: "Little things, big impact",
    search: "sunglasses",
    image: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Lifestyle",
    note: "Everyday essentials",
    search: "backpack",
    image: "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=85",
  },
];

const reassurances = [
  { title: "Free delivery", text: "On orders over $50" },
  { title: "30-day returns", text: "Changed your mind? No problem" },
  { title: "Secure payment", text: "Your details stay private" },
];

function SectionHeading({ eyebrow, title, description, action }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-[.18em] text-[#6f8a6c]">{eyebrow}</p>
        <h2 className="text-3xl font-semibold tracking-[-.04em] text-[#263d30] sm:text-4xl">{title}</h2>
        <p className="mt-2 max-w-md text-[#657361]">{description}</p>
      </div>
      {action}
    </div>
  );
}

function Home() {
  const { products, loading, usingPlaceholder } = useProducts();

  const scrollToStory = () =>
    document.getElementById("story")?.scrollIntoView({ behavior: "smooth" });

  return (
    <>
      {/* ============ Hero ============ */}
      <section className="mx-auto max-w-6xl px-4 pt-6 sm:pt-8">
        <div className="relative grid min-h-[480px] overflow-hidden rounded-[26px] bg-[#e5e9de] md:min-h-[540px] md:grid-cols-[1fr_.9fr]">
          <div className="relative z-10 flex flex-col items-start justify-center px-6 py-12 sm:px-12 md:px-14">
            <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#cbd5c5] bg-white/60 px-3 py-1.5 text-xs font-semibold text-[#4e674e]">
              <Sparkles size={14} /> Thoughtfully picked for you
            </span>

            <h1 className="max-w-xl text-[clamp(2.6rem,6vw,4.8rem)] font-semibold leading-[1.02] tracking-[-.06em] text-[#263d30]">
              Make everyday feel a little{" "}
              <span className="font-serif font-normal italic">more you.</span>
            </h1>

            <p className="mt-5 max-w-md text-base leading-7 text-[#5f6c5d]">
              Useful, beautiful things for the spaces you live in and the life you love.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/products" className={btnPrimary}>
                Explore the collection <ArrowRight size={17} />
              </Link>
              <button onClick={scrollToStory} className={btnSecondary}>
                Our philosophy <ArrowDownRight size={17} />
              </button>
            </div>

            <div className="mt-9 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[#657361]">
              <span className="flex items-center gap-1.5"><Check size={14} /> Curated essentials</span>
              <span className="flex items-center gap-1.5"><Check size={14} /> Everyday value</span>
            </div>
          </div>

          <div className="relative min-h-[260px] bg-[#d5dccf] md:min-h-full">
            <img
              src="https://images.unsplash.com/photo-1616486029423-aaa4789e8c9a?auto=format&fit=crop&w=1200&q=90"
              alt="Calm, naturally styled living space"
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute bottom-5 right-5 max-w-[190px] rounded-2xl bg-white/90 p-4 backdrop-blur">
              <p className="text-xs text-[#758070]">This week's edit</p>
              <p className="mt-1 font-semibold text-[#263d30]">Small upgrades. Good energy.</p>
            </div>
          </div>
        </div>

        {/* Reassurance strip */}
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {reassurances.map((r) => (
            <div key={r.title} className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 ring-1 ring-[#e3e7dc]">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[#edf0e8] text-[#354c37]">
                <Check size={16} />
              </span>
              <div>
                <p className="text-sm font-semibold text-[#263d30]">{r.title}</p>
                <p className="text-xs text-[#6b7867]">{r.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ============ Categories ============ */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <SectionHeading
          eyebrow="Shop by mood"
          title="Find your kind of lovely"
          description="A few good places to start, whatever you're looking for."
        />

        <div className="grid gap-4 sm:grid-cols-3">
          {categories.map((c) => (
            <Link
              key={c.name}
              to={`/products?search=${c.search}`}
              className="group relative min-h-[250px] overflow-hidden rounded-[20px] bg-[#d5dccf] sm:min-h-[320px]"
            >
              <img
                src={c.image}
                alt=""
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1c2c20]/75 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white sm:p-6">
                <div>
                  <h3 className="text-2xl font-semibold tracking-tight">{c.name}</h3>
                  <p className="mt-1 text-sm text-white/80">{c.note}</p>
                </div>
                <span className="grid h-10 w-10 place-items-center rounded-full bg-white/20 backdrop-blur transition group-hover:bg-white group-hover:text-[#263d30]">
                  <ArrowRight size={18} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ============ Favourites ============ */}
      <section className="mx-auto max-w-6xl px-4 pb-4">
        <SectionHeading
          eyebrow="The good stuff"
          title="A few favourites"
          description="Considered pieces that earn their place in your everyday."
          action={
            <Link to="/products" className="hidden items-center gap-2 text-sm font-semibold text-[#354c37] hover:underline sm:inline-flex">
              Shop everything <ArrowRight size={16} />
            </Link>
          }
        />

        {usingPlaceholder && !loading && <Notice />}

        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="animate-pulse">
                <div className="aspect-[4/4.7] rounded-2xl bg-[#e7e9e1]" />
                <div className="mt-3 h-4 w-2/3 rounded bg-[#e7e9e1]" />
                <div className="mt-2 h-4 w-1/3 rounded bg-[#e7e9e1]" />
              </div>
            ))}
          </div>
        ) : (
          <ProductGrid products={products.slice(0, 4)} />
        )}

        <div className="mt-7 text-center sm:hidden">
          <Link to="/products" className={btnSecondary}>
            Shop all products <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* ============ Story ============ */}
      <section id="story" className="mx-auto max-w-6xl px-4 py-16 sm:py-20">
        <div className="grid gap-8 rounded-[26px] bg-[#263d30] p-7 text-white sm:p-10 md:grid-cols-2 md:items-center md:p-14">
          <div>
            <p className="mb-3 text-xs font-bold uppercase tracking-[.18em] text-[#c3d4b9]">A little less noise</p>
            <h2 className="max-w-lg text-3xl font-semibold leading-tight tracking-[-.04em] sm:text-4xl">
              Good design isn't about more. It's about what matters.
            </h2>
          </div>

          <div>
            <p className="text-sm leading-7 text-white/75">
              We believe everyday objects can make ordinary moments feel special. ShopHub brings
              together thoughtful finds with simple style, practical details, and a little room for joy.
            </p>

            <div className="mt-6 grid grid-cols-2 gap-4">
              <div className="rounded-2xl border border-white/15 p-4">
                <Leaf size={20} className="text-[#c3d4b9]" />
                <p className="mt-3 font-semibold">Considered choices</p>
                <p className="mt-1 text-xs leading-5 text-white/65">A collection with intention.</p>
              </div>
              <div className="rounded-2xl border border-white/15 p-4">
                <Package size={20} className="text-[#c3d4b9]" />
                <p className="mt-3 font-semibold">Made for real life</p>
                <p className="mt-1 text-xs leading-5 text-white/65">Style meets everyday use.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;