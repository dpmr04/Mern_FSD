export function validateEmail(email) {
  if (!email) return 'Email is required.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.'
  return ''
}

export function validateRegister(values) {
  const errors = {}
  if (!values.name) errors.name = 'Name is required.'

  const emailError = validateEmail(values.email)
  if (emailError) errors.email = emailError

  if (!values.password) {
    errors.password = 'Password is required.'
  } else if (
    values.password.length < 8 ||
    !/[A-Z]/.test(values.password) ||
    !/[a-z]/.test(values.password) ||
    !/[^A-Za-z0-9]/.test(values.password)
  ) {
    errors.password =
      'Password must be at least 8 characters with an uppercase letter, a lowercase letter and a special character.'
  }

  if (!values.age) {
    errors.age = 'Age is required.'
  } else if (!/^\d+$/.test(values.age) || Number(values.age) < 18) {
    errors.age = 'Age must be a whole number of 18 or above.'
  }

  return errors
}
