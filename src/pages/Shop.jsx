import { useEffect, useState } from 'react'
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { getProductById } from '../api/productsApi'
import { price, photo } from '../utils/shop'
import ProductCard, { Buy } from '../components/ProductCard'

function ProductList({ list, shop, featured }) {
  const { search } = useLocation()
  return (
    <div className="products-grid" id={featured ? 'featured' : undefined}>
      {list.map((p) => (
        <ProductCard
          key={p.id}
          product={p}
          shop={shop}
          back={'/catalog' + search}
        />
      ))}
    </div>
  )
}

export function HomePage({ shop }) {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow">Собери своё рабочее место</p>
          <h1>
            Хорошая техника.
            <br />
            Твой ритм.
          </h1>
          <p>
            Для первой пары, последнего дедлайна
            <br />и вечера, который наконец-то твой.
          </p>
          <Link className="button" to="/catalog">
            Выбрать технику ↗
          </Link>
          <div className="hero-tags">
            {['Ноутбуки', 'Клавиатуры', 'Аудио'].map((c) => (
              <Link key={c} to={'/catalog?category=' + c}>
                <span>{c}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="hero-photo">
          <img
            src={import.meta.env.BASE_URL + 'images/product-6.jpg'}
            alt="Игровой компьютер"
          />
        </div>
      </section>
      <section className="section">
        <div className="section-heading">
          <h2>Выбор techshop</h2>
          <Link to="/catalog">Весь каталог ↗</Link>
        </div>
        <ProductList
          featured
          shop={shop}
          list={shop.products
            .filter((p) => p.badge && p.isAvailable)
            .slice(0, 4)}
        />
      </section>
    </>
  )
}

export function CatalogPage({ shop }) {
  const [params, setParams] = useSearchParams()
  const read = (key) => params.get(key) || ''
  function update(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }
  const categories = [...new Set(shop.products.map((p) => p.category))]
  const list = shop.products.filter(
    (p) =>
      p.title.toLowerCase().includes(read('q').trim().toLowerCase()) &&
      (!read('category') || read('category') === p.category) &&
      (!read('stock') || p.isAvailable) &&
      (!read('fav') || shop.favorites.includes(p.id)),
  )
  if (read('sort') === 'asc') list.sort((a, b) => a.price - b.price)
  if (read('sort') === 'desc') list.sort((a, b) => b.price - a.price)
  if (read('sort') === 'title')
    list.sort((a, b) => a.title.localeCompare(b.title, 'ru'))
  return (
    <>
      <div className="page-heading">
        <h1>Каталог</h1>
      </div>
      <div className="catalog-layout">
        <aside className="filters">
          <label>
            Поиск
            <input
              type="search"
              placeholder="Например, Air"
              value={read('q')}
              onChange={(e) => update('q', e.target.value)}
            />
          </label>
          <label>
            Категория
            <select
              value={read('category')}
              onChange={(e) => update('category', e.target.value)}
            >
              <option value="">Все категории</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          {[
            ['stock', 'В наличии'],
            ['fav', 'Избранное'],
          ].map(([key, title]) => (
            <label key={key} className="check">
              <input
                type="checkbox"
                checked={!!read(key)}
                onChange={(e) => update(key, e.target.checked ? '1' : '')}
              />
              {title}
            </label>
          ))}
          <button className="secondary" onClick={() => setParams({})}>
            Сбросить
          </button>
        </aside>
        <section>
          <div className="catalog-toolbar">
            <strong aria-live="polite">Найдено · {list.length}</strong>
            <select
              aria-label="Сортировка"
              value={read('sort')}
              onChange={(e) => update('sort', e.target.value)}
            >
              <option value="">По умолчанию</option>
              <option value="asc">Сначала дешевле</option>
              <option value="desc">Сначала дороже</option>
              <option value="title">По названию</option>
            </select>
          </div>
          {list.length ? (
            <ProductList shop={shop} list={list} />
          ) : (
            <div className="empty">
              <h2>Ничего не найдено</h2>
              <p>Попробуйте изменить запрос или сбросить фильтры.</p>
            </div>
          )}
        </section>
      </div>
    </>
  )
}

export function Missing({ product = false }) {
  return (
    <div className="empty">
      <h1>{product ? 'Товар не найден' : '404 · Страница не найдена'}</h1>
      <Link className="button" to="/catalog">
        В каталог
      </Link>
    </div>
  )
}

export function ProductPage({ shop }) {
  const { productId } = useParams()
  const { state } = useLocation()
  const [result, setResult] = useState({})
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    getProductById(productId, controller.signal)
      .then((product) => setResult({ productId, product, attempt }))
      .catch((error) => {
        if (error.name !== 'AbortError')
          setResult({ productId, failed: true, attempt })
      })
    return () => controller.abort()
  }, [productId, attempt])
  if (result.productId !== productId || result.attempt !== attempt)
    return <p role="status">Загрузка…</p>
  if (result.failed)
    return (
      <div className="empty">
        Ошибка загрузки товара{' '}
        <button className="button" onClick={() => retry(attempt + 1)}>
          Повторить
        </button>
      </div>
    )
  const p = result.product
  if (!p) return <Missing product />
  return (
    <>
      <div className="breadcrumbs">
        <Link to={state?.back || '/catalog'}>← Назад в каталог</Link>
      </div>
      <article className="detail-layout">
        <img src={photo(p)} alt={p.title} />
        <div className="detail-copy">
          <span className="eyebrow">{p.category}</span>
          <h1>{p.title}</h1>
          <p>{p.description}</p>
          <dl className="specs">
            {Object.entries(p.specs).map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
          <strong className="price">{price(p.price)}</strong>
          <p>{p.isAvailable ? 'В наличии' : 'Нет в наличии'}</p>
          <div className="card-actions">
            <Buy product={p} shop={shop} />
            <Link className="button light" to={'/order?product=' + p.id}>
              Оставить заявку
            </Link>
          </div>
        </div>
      </article>
    </>
  )
}
