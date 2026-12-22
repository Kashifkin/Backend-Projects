import ProductCard from './ProductCard'

export default function ProductGrid({ products }) {
  if (!products.length) return <div className="rounded-2xl border border-dashed border-[#d6dbd0] px-6 py-16 text-center"><p className="text-lg font-semibold">No products found</p><p className="mt-2 text-sm text-[#727b70]">Try another search or clear your filters.</p></div>
  return <div className="grid grid-cols-2 gap-x-4 gap-y-9 sm:gap-x-6 md:grid-cols-3 lg:grid-cols-4">{products.map((product, index) => <ProductCard key={product.id} product={product} index={index} />)}</div>
}
