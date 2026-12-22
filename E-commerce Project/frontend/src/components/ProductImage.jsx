import { useState } from "react";
import { getImageUrl } from "../utils/format";

// Shows the product image. If there is none (or it fails to load),
// shows a friendly emoji tile instead.
function ProductImage({ product, className = "" }) {
  const [failed, setFailed] = useState(false);
  const src = getImageUrl(product.image);

  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-teal-50 text-6xl ${className}`} role="img" aria-label={product.name}>
        {product.emoji || "🛍️"}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export default ProductImage;
