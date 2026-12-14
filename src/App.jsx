import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  NavLink,
  useLocation,
} from 'react-router-dom'
import { getProducts } from './api/productsApi'
import { useStored } from './utils/shop'
import { HomePage, CatalogPage, ProductPage, Missing } from './pages/Shop'
import CartPage from './pages/CartPage'
import OrderPage from './pages/OrderPage'
import './responsive.css'
import './shop.css'

function Header({ count }) {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">↗</span>techshop
        </Link>
        <nav>
          <NavLink to="/">Главная</NavLink>
          <NavLink to="/catalog">Каталог</NavLink>
          <NavLink to="/order">Заявка</NavLink>
        </nav>
        <NavLink className="cart-link" to="/cart">
          Корзина{' '}
          <span className="cart-count" aria-live="polite">
            {count}
          </span>
        </NavLink>
      </div>
    </header>
  )
}

export default function App() {
  const [cart, setCart] = useStored('techshop.cart', {})
  const [favorites, setFavorites] = useStored('techshop.favorites', [])
  const [products, setProducts] = useState(null)
  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    getProducts(controller.signal)
      .then(setProducts)
      .catch((error) => {
        if (error.name !== 'AbortError') setFailed(true)
      })
    return () => controller.abort()
  }, [attempt])
  const items = (products || []).filter((p) => p.isAvailable && cart[p.id] > 0)
  const count = items.reduce((sum, p) => sum + cart[p.id], 0)
  function change(id, quantity) {
    setCart((prev) => ({ ...prev, [id]: Math.max(0, Math.min(99, quantity)) }))
  }
  function toggle(id) {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    )
  }
  const shop = { products, favorites, toggle, change, cart }
  const content = failed ? (
    <div role="alert" className="empty">
      <p>Не удалось загрузить каталог.</p>
      <button
        className="button"
        onClick={() => {
          setFailed(false)
          retry(attempt + 1)
        }}
      >
        Повторить
      </button>
    </div>
  ) : !products ? (
    <p role="status">Загружаем товары…</p>
  ) : null
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <a className="skip-link" href="#main">
        К содержанию
      </a>
      <Header count={count} />
      <main className="container" id="main">
        <Routes>
          <Route path="/" element={content || <HomePage shop={shop} />} />
          <Route
            path="/catalog"
            element={content || <CatalogPage shop={shop} />}
          />
          <Route
            path="/catalog/:productId"
            element={<ProductPage shop={shop} />}
          />
          <Route
            path="/cart"
            element={
              content || (
                <CartPage
                  items={items}
                  cart={cart}
                  change={change}
                  clear={() => setCart({})}
                />
              )
            }
          />
          <Route
            path="/order"
            element={content || <OrderPage products={products} items={items} />}
          />
          <Route path="*" element={<Missing />} />
        </Routes>
      </main>
      <footer>
        <div className="container">techshop · Учебный магазин · КР №5</div>
      </footer>
    </BrowserRouter>
  )
}
