import { Link } from 'react-router-dom'
import { price, photo } from '../utils/shop'

export default function CartPage({ items, cart, change, clear }) {
  const total = items.reduce((sum, p) => sum + p.price * cart[p.id], 0)
  if (!items.length)
    return (
      <div className="empty">
        <h1>Корзина пуста</h1>
        <Link className="button" to="/catalog">
          В каталог
        </Link>
      </div>
    )
  return (
    <>
      <div className="page-heading">
        <h1>Корзина</h1>
      </div>
      <div className="checkout-layout">
        <section>
          {items.map((p) => (
            <article className="cart-row" key={p.id}>
              <img src={photo(p)} alt="" />
              <div className="cart-info">
                <h2>
                  <Link to={'/catalog/' + p.id}>{p.title}</Link>
                </h2>
                <p>{price(p.price)} за шт.</p>
                <button className="remove" onClick={() => change(p.id, 0)}>
                  Удалить
                </button>
              </div>
              <div className="quantity">
                <button
                  aria-label={'Уменьшить — ' + p.title}
                  disabled={cart[p.id] === 1}
                  onClick={() => change(p.id, cart[p.id] - 1)}
                >
                  −
                </button>
                {cart[p.id]}
                <button
                  aria-label={'Увеличить — ' + p.title}
                  disabled={cart[p.id] >= 99}
                  onClick={() => change(p.id, cart[p.id] + 1)}
                >
                  +
                </button>
              </div>
              <strong>{price(p.price * cart[p.id])}</strong>
            </article>
          ))}
        </section>
        <aside className="summary">
          <h2>Ваш заказ</h2>
          <div className="summary-line total">
            <span>Итого</span>
            <strong>{price(total)}</strong>
          </div>
          <Link className="button wide" to="/order?product=cart">
            Оставить заявку
          </Link>
          <button className="remove" onClick={clear}>
            Очистить корзину
          </button>
        </aside>
      </div>
    </>
  )
}
