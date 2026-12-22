import { useEffect, useState } from "react";
import { getProducts } from "../api/api";
import placeholderProducts from "../data/placeholderProducts";

// Loads products from Django. Falls back to placeholder products
// if the API is empty or unreachable.
export default function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingPlaceholder, setUsingPlaceholder] = useState(false);

  useEffect(() => {
    let cancelled = false;

    getProducts()
      .then((list) => {
        if (cancelled) return;
        if (list.length > 0) {
          setProducts(list);
        } else {
          setProducts(placeholderProducts);
          setUsingPlaceholder(true);
        }
      })
      .catch(() => {
        if (cancelled) return;
        setProducts(placeholderProducts);
        setUsingPlaceholder(true);
      })
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, []);

  return { products, loading, usingPlaceholder };
}
