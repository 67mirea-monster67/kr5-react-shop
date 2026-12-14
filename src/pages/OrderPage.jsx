import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useStored } from '../utils/shop'
import { validate } from '../utils/formValidation'

const blank = { name: '', email: '', phone: '', comment: '', product: '' }
const fields = [
  ['name', 'Имя', 'text'],
  ['email', 'E-mail', 'email'],
  ['phone', 'Телефон', 'tel'],
]

export default function OrderPage({ products, items }) {
  const [params, setParams] = useSearchParams()
  const [draft, setDraft] = useStored('techshop.draft', blank)
  const [consent, setConsent] = useState(false)
  const [checked, setChecked] = useState(false)
  const [success, setSuccess] = useState(false)
  const choices = products.map((p) => [String(p.id), p.title])
  if (items.length) choices.unshift(['cart', 'Товары из корзины'])
  choices.push(['question', 'Вопрос о доставке'])
  const selected = params.get('product') ?? draft.product
  const data = {
    ...draft,
    product: choices.some(([id]) => id === selected) ? selected : '',
  }
  const errors = checked ? validate(data, consent) : {}
  function input(key) {
    return {
      name: key,
      value: data[key],
      'aria-invalid': !!errors[key],
      'aria-describedby': errors[key] ? key + '-error' : undefined,
      onChange: (e) => {
        setSuccess(false)
        setDraft({ ...data, [key]: e.target.value })
        if (params.has('product')) setParams({}, { replace: true })
      },
    }
  }
  function message(key) {
    return (
      errors[key] && (
        <span className="error" id={key + '-error'} role="alert">
          {errors[key]}
        </span>
      )
    )
  }
  function submit(e) {
    e.preventDefault()
    setChecked(true)
    if (Object.keys(validate(data, consent)).length) return
    setSuccess(true)
    setChecked(false)
    setConsent(false)
    setDraft(blank)
    setParams({}, { replace: true })
  }
  return (
    <section className="order">
      <div className="page-heading">
        <h1>Заявка</h1>
        <p>Учебная форма. Данные не отправляются на сервер.</p>
      </div>
      <form className="form-panel" noValidate onSubmit={submit}>
        <div className="form-grid">
          {fields.map(([key, title, type]) => (
            <label key={key}>
              {title}
              <input
                type={type}
                {...input(key)}
                required
                placeholder={type === 'tel' ? '+7 (900) 000-00-00' : undefined}
              />
              {message(key)}
            </label>
          ))}
          <label>
            Товар или тема
            <select {...input('product')} required>
              <option value="">Выберите из списка</option>
              {choices.map(([id, title]) => (
                <option value={id} key={id}>
                  {title}
                </option>
              ))}
            </select>
            {message('product')}
          </label>
          <label className="full">
            Комментарий
            <textarea rows="3" maxLength={1000} {...input('comment')} />
          </label>
          <div className="full">
            <label className="check">
              <input
                type="checkbox"
                required
                checked={consent}
                aria-invalid={!!errors.consent}
                onChange={(e) => {
                  setConsent(e.target.checked)
                  setSuccess(false)
                }}
              />
              Согласен на обработку персональных данных
            </label>
            {message('consent')}
          </div>
        </div>
        <button className="button">Отправить заявку ↗</button>
        {success && (
          <p className="success" role="status">
            Заявка успешно подготовлена. Черновик удалён.
          </p>
        )}
      </form>
    </section>
  )
}
