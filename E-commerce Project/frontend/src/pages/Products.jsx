import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import useProducts from "../hooks/useProducts";
import ProductGrid from "../components/ProductGrid";
import Loader from "../components/Loader";
import Notice from "../components/Notice";

function Products() {
  const { products, loading, usingPlaceholder } = useProducts();
  const [params, setParams] = useSearchParams();
  const [sort, setSort] = useState("default");
  const [inStockOnly, setInStockOnly] = useState(false);

  const search = (params.get("search") || "").trim();

  const visible = useMemo(() => {
    let list = products.filter((p) => {
      const text = `${p.name} ${p.description}`.toLowerCase();
      return text.includes(search.toLowerCase());
    });

    if (inStockOnly) list = list.filter((p) => p.stock > 0);

    if (sort === "price-asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sort === "price-desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sort === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));

    return list;
  }, [products, search, sort, inStockOnly]);

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <h1 className="text-3xl font-extrabold text-slate-900">
            {search ? `Results for "${search}"` : "All products"}
          </h1>
          <p className="mt-1 text-slate-500">Find something you will love.</p>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-8">
        {loading ? (
          <Loader text="Loading products..." />
        ) : (
          <>
            {usingPlaceholder && <Notice />}

            {/* Toolbar */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-slate-500">
                {visible.length} {visible.length === 1 ? "product" : "products"}
                {search && (
                  <button onClick={() => setParams({})} className="ml-3 font-semibold text-teal-700 hover:underline">
                    Clear search
                  </button>
                )}
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 accent-teal-700"
                  />
                  In stock only
                </label>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                  className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="default">Sort: Featured</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                  <option value="name">Name: A to Z</option>
                </select>
              </div>
            </div>

            {visible.length > 0 ? (
              <ProductGrid products={visible} />
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white py-16 text-center">
                <p className="text-lg font-semibold text-slate-800">No products match your search</p>
                <p className="mt-1 text-slate-500">Try a different word or clear your filters.</p>
                <Link to="/products" onClick={() => setInStockOnly(false)} className="mt-4 inline-block font-semibold text-teal-700 hover:underline">
                  See all products
                </Link>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

export default Products;
