import { Link } from 'react-router-dom'
import { price, photo } from '../utils/shop'

export function Buy({ product: p, shop }) {
  const qty = shop.cart[p.id] || 0
  return qty && p.isAvailable ? (
    <Link className="button" to="/cart">
      В корзине · {qty}
    </Link>
  ) : (
    <button
      className="button"
      disabled={!p.isAvailable}
      onClick={() => shop.change(p.id, 1)}
    >
      {p.isAvailable ? 'В корзину' : 'Нет в наличии'}
    </button>
  )
}

export default function ProductCard({ product: p, shop, back }) {
  const liked = shop.favorites.includes(p.id)
  const href = '/catalog/' + p.id
  return (
    <article className="product-card">
      <div className="card-photo">
        <Link to={href} state={{ back }}>
          <img loading="lazy" src={photo(p)} alt={p.title} />
        </Link>
        {p.badge && <span className="badge">{p.badge}</span>}
        <button
          className="favorite"
          aria-label={'Избранное — ' + p.title}
          aria-pressed={liked}
          onClick={() => shop.toggle(p.id)}
        >
          {liked ? '♥' : '♡'}
        </button>
      </div>
      <div className="card-body">
        <span className="category-label">
          {p.category} · {p.isAvailable ? 'В наличии' : 'Нет в наличии'}
        </span>
        <h3>
          <Link to={href} state={{ back }}>
            {p.title}
          </Link>
        </h3>
        <p className="muted small">{p.description}</p>
        <strong className="price">{price(p.price)}</strong>
        <div className="card-actions">
          <Link className="button light" to={href} state={{ back }}>
            Подробнее
          </Link>
          <Buy product={p} shop={shop} />
        </div>
      </div>
    </article>
  )
}
