export async function getProducts(signal) {
  const response = await fetch(import.meta.env.BASE_URL + 'products.json', {
    signal,
  })
  if (!response.ok) throw new Error('Ошибка загрузки каталога')
  const data = await response.json()
  if (!Array.isArray(data)) throw new Error('Неверный формат')
  return data
}

export async function getProductById(productId, signal) {
  const products = await getProducts(signal)
  return products.find((p) => String(p.id) === String(productId))
}
