export const LOAN_TYPES = ['HOME', 'PERSONAL', 'EDUCATION', 'VEHICLE']

export function validateEmail(email) {
  if (!email) return 'Email is required.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Enter a valid email address.'
  return ''
}

export function validateRegistration(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Name is required.'
  const emailError = validateEmail(values.email)
  if (emailError) errors.email = emailError
  if (!values.password) errors.password = 'Password is required.'
  else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,}$/.test(values.password)) {
    errors.password = 'Password must be at least 8 characters and include uppercase, lowercase and a special character.'
  }
  if (!values.age) errors.age = 'Age is required.'
  else if (!/^\d+$/.test(values.age) || Number(values.age) < 18) errors.age = 'Age must be a whole number of 18 or above.'
  return errors
}

export function validateRequest(values) {
  const errors = {}
  if (!LOAN_TYPES.includes(values.loanType)) errors.loanType = 'Choose a loan type.'
  if (values.amount === '' || !Number.isFinite(Number(values.amount)) || Number(values.amount) < 10000 || Number(values.amount) > 10000000) {
    errors.amount = 'Amount must be between 10000 and 10000000.'
  }
  if (values.tenureMonths === '' || !/^\d+$/.test(String(values.tenureMonths)) || Number(values.tenureMonths) < 6 || Number(values.tenureMonths) > 360) {
    errors.tenureMonths = 'Tenure must be a whole number from 6 to 360 months.'
  }
  const purpose = String(values.purpose || '').trim()
  if (purpose.length < 10 || purpose.length > 200) errors.purpose = 'Purpose must be 10 to 200 characters.'
  return errors
}
