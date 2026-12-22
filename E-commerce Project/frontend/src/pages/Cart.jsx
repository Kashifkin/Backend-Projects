import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { formatPrice } from "../utils/format";
import ProductImage from "../components/ProductImage";

function Cart() {
  const { items, updateQuantity, removeFromCart, clearCart, cartTotal, cartCount } = useCart();
  const { user } = useAuth();
  const [message, setMessage] = useState("");

  // Checkout is not connected to a backend order API yet.
  const handleCheckout = () => {
    if (!user) {
      setMessage("Please log in to place your order.");
      return;
    }
    setMessage("Checkout will be connected to your orders API in a later step.");
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center">
        <div className="text-6xl">🛒</div>
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-slate-500">Add something you like and it will show up here.</p>
        <Link to="/products" className="mt-6 inline-block rounded-lg bg-teal-700 px-6 py-3 font-semibold text-white hover:bg-teal-800">
          Start shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-end justify-between">
        <h1 className="text-3xl font-extrabold text-slate-900">Your cart ({cartCount})</h1>
        <button onClick={clearCart} className="text-sm font-semibold text-slate-500 hover:text-red-600">
          Empty cart
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <ul className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <li key={item.id} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-4">
              <Link to={`/products/${item.id}`} className="h-24 w-24 shrink-0 overflow-hidden rounded-lg">
                <ProductImage product={item} className="h-full w-full text-4xl" />
              </Link>

              <div className="flex flex-1 flex-col">
                <div className="flex justify-between gap-2">
                  <Link to={`/products/${item.id}`} className="font-semibold text-slate-900 hover:text-teal-700">
                    {item.name}
                  </Link>
                  <p className="font-bold text-slate-900">{formatPrice(Number(item.price) * item.quantity)}</p>
                </div>
                <p className="text-sm text-slate-500">{formatPrice(item.price)} each</p>

                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      aria-label={`Decrease quantity of ${item.name}`}
                      className="px-3 py-1 hover:bg-slate-100"
                    >
                      −
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      aria-label={`Increase quantity of ${item.name}`}
                      className="px-3 py-1 hover:bg-slate-100"
                    >
                      +
                    </button>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-sm font-semibold text-red-600 hover:underline">
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* Summary */}
        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Order summary</h2>
          <dl className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <dt>Subtotal</dt>
              <dd>{formatPrice(cartTotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt>Delivery</dt>
              <dd>{cartTotal >= 50 ? "Free" : formatPrice(5)}</dd>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <dt>Total</dt>
              <dd>{formatPrice(cartTotal + (cartTotal >= 50 ? 0 : 5))}</dd>
            </div>
          </dl>

          <button
            onClick={handleCheckout}
            className="mt-6 w-full rounded-lg bg-teal-700 px-4 py-3 font-semibold text-white hover:bg-teal-800"
          >
            Checkout
          </button>
          {message && (
            <p className="mt-3 text-sm text-amber-800" role="status">
              {message}{" "}
              {!user && (
                <Link to="/login" className="font-semibold underline">
                  Log in
                </Link>
              )}
            </p>
          )}
          <Link to="/products" className="mt-4 block text-center text-sm font-semibold text-teal-700 hover:underline">
            Keep shopping
          </Link>
        </aside>
      </div>
    </div>
  );
}

export default Cart;
