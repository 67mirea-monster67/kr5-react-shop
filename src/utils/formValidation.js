export function validate(data, consent) {
  const errors = {}
  if (data.name.trim().length < 2)
    errors.name = 'Укажите имя из двух или более символов'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim()))
    errors.email = 'Проверьте адрес электронной почты'
  if (!/^(?:\+?7|8)\d{10}$/.test(data.phone.replace(/[\s()-]/g, '')))
    errors.phone = 'Укажите 11 цифр, начиная с 7 или 8'
  if (!data.product) errors.product = 'Выберите товар или тему'
  if (!consent) errors.consent = 'Подтвердите согласие на обработку данных'
  return errors
}
