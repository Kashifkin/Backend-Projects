import { createContext, useContext, useEffect, useMemo, useState } from 'react'

const CartContext = createContext(null)
const STORAGE_KEY = 'shopwave-cart'

function readCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(readCart)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const addToCart = (product, quantity = 1) => {
    setItems((current) => {
      const existing = current.find((item) => String(item.id) === String(product.id))
      if (existing) {
        return current.map((item) => item.id === product.id
          ? { ...item, quantity: Math.min(item.quantity + quantity, Math.max(1, product.stock || 99)) }
          : item)
      }
      return [...current, { ...product, quantity: Math.min(quantity, Math.max(1, product.stock || 99)) }]
    })
  }

  const updateQuantity = (id, quantity) => {
    if (quantity < 1) {
      setItems((current) => current.filter((item) => String(item.id) !== String(id)))
      return
    }
    setItems((current) => current.map((item) => String(item.id) === String(id)
      ? { ...item, quantity: Math.min(quantity, Math.max(1, item.stock || 99)) }
      : item))
  }

  const removeFromCart = (id) => setItems((current) => current.filter((item) => String(item.id) !== String(id)))
  const clearCart = () => setItems([])
  const value = useMemo(() => ({
    items,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0),
  }), [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) throw new Error('useCart must be used within CartProvider')
  return context
}
