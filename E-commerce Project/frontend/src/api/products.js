import { sampleProducts } from '../data/sampleProducts'

const API_BASE = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/$/, '')
const PRODUCTS_URL = `${API_BASE}/api/products/`

function normalizeProduct(product) {
  let image = product.image || ''
  if (image && !/^https?:\/\//i.test(image) && !image.startsWith('data:')) {
    image = `${API_BASE}${image.startsWith('/') ? '' : '/'}${image}`
  }
  return {
    ...product,
    name: product.name || 'Untitled product',
    description: product.description || 'A thoughtful find for everyday living.',
    price: Number(product.price ?? 0),
    stock: Number(product.stock ?? 0),
    image,
    category: product.category || 'All products',
  }
}

export async function getProducts() {
  const response = await fetch(PRODUCTS_URL)
  if (!response.ok) throw new Error(`Product API returned ${response.status}`)
  const payload = await response.json()
  const items = Array.isArray(payload) ? payload : payload.results
  if (!Array.isArray(items)) throw new Error('The products API returned an unexpected response.')
  return items.map(normalizeProduct)
}

export function getSampleProducts() {
  return sampleProducts.map(normalizeProduct)
}

export async function getProductById(id) {
  try {
    const response = await fetch(`${PRODUCTS_URL}${id}/`)
    if (!response.ok) throw new Error('Product not found')
    return normalizeProduct(await response.json())
  } catch {
    return getSampleProducts().find((product) => String(product.id) === String(id)) || null
  }
}
