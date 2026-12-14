import { useEffect, useState } from 'react'

export const price = (value) => value.toLocaleString('ru-RU') + ' ₽'
export const photo = (product) => import.meta.env.BASE_URL + product.image

export function useStored(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key))
      if (
        data &&
        typeof data === 'object' &&
        Array.isArray(data) === Array.isArray(initial)
      )
        return Array.isArray(data) ? data : { ...initial, ...data }
    } catch {
      /* Хранилище недоступно */
    }
    return initial
  })
  useEffect(() => {
    try {
      if (Object.values(value).some(Boolean))
        localStorage.setItem(key, JSON.stringify(value))
      else localStorage.removeItem(key)
    } catch {
      /* Продолжаем в памяти */
    }
  }, [value, key])
  return [value, setValue]
}
