import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getProductById } from "../api/api";
import placeholderProducts from "../data/placeholderProducts";
import { useCart } from "../context/CartContext";
import { formatPrice } from "../utils/format";
import ProductImage from "../components/ProductImage";
import Loader from "../components/Loader";

function ProductDetails() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setQuantity(1);

    getProductById(id)
      .then((data) => !cancelled && setProduct(data))
      .catch(() => {
        // API unavailable: try the placeholder products
        const sample = placeholderProducts.find((p) => String(p.id) === id);
        if (!cancelled) setProduct(sample || null);
      })
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) return <Loader text="Loading product..." />;

  if (!product) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold text-slate-900">Product not found</h1>
        <p className="mt-2 text-slate-500">It may have been removed.</p>
        <Link to="/products" className="mt-6 inline-block rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800">
          Back to products
        </Link>
      </div>
    );
  }

  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    addToCart(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/products" className="text-sm font-semibold text-teal-700 hover:underline">
        Back to products
      </Link>

      <div className="mt-6 grid gap-8 md:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <ProductImage product={product} className="aspect-square w-full text-9xl" />
        </div>

        <div>
          <h1 className="text-3xl font-extrabold text-slate-900">{product.name}</h1>
          <p className="mt-3 text-3xl font-extrabold text-teal-800">{formatPrice(product.price)}</p>

          <p className={`mt-3 text-sm font-semibold ${outOfStock ? "text-red-600" : "text-teal-700"}`}>
            {outOfStock ? "Sold out" : `In stock (${product.stock} available)`}
          </p>

          <p className="mt-5 max-w-prose leading-relaxed text-slate-600">{product.description}</p>

          {!outOfStock && (
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-4 py-2 text-lg hover:bg-slate-100"
                >
                  −
                </button>
                <span className="w-10 text-center font-semibold">{quantity}</span>
                <button
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Increase quantity"
                  className="px-4 py-2 text-lg hover:bg-slate-100"
                >
                  +
                </button>
              </div>

              <button
                onClick={handleAdd}
                className="rounded-lg bg-teal-700 px-8 py-3 font-semibold text-white hover:bg-teal-800"
              >
                {added ? "Added to cart" : "Add to cart"}
              </button>
            </div>
          )}

          {added && (
            <Link to="/cart" className="mt-4 inline-block text-sm font-semibold text-teal-700 hover:underline">
              Go to cart
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProductDetails;
