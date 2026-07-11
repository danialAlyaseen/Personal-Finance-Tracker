
export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateName(name) {
  const trimmed = (name || '').trim();
  if (!trimmed) return 'Name is required.';
  if (trimmed.length < 2 || trimmed.length > 100) return 'Name must be between 2 and 100 characters.';
  if (!/^[\p{L}\s'-]+$/u.test(trimmed)) return "Name can only contain letters, spaces, apostrophes and hyphens.";
  return '';
}

export function validateEmail(email) {
  const trimmed = (email || '').trim();
  if (!trimmed) return 'Email is required.';
  if (!EMAIL_REGEX.test(trimmed)) return 'Please enter a valid email address.';
  if (trimmed.length > 254) return 'Email is too long.';
  return '';
}


export function validatePassword(password) {
  const value = password || '';
  const checks = {
    length: value.length >= 8 && value.length <= 72,
    lower: /[a-z]/.test(value),
    upper: /[A-Z]/.test(value),
    number: /\d/.test(value),
    special: /[^A-Za-z0-9]/.test(value),
  };
  const allPass = Object.values(checks).every(Boolean);
  let error = '';
  if (!value) error = 'Password is required.';
  else if (!allPass) error = 'Password does not meet all requirements below.';
  return { error, checks };
}

export function validateLoginPassword(password) {
  if (!password) return 'Password is required.';
  return '';
}

const ALLOWED_TYPES = ['Income', 'Expense'];

export function validateTransaction(form) {
  const errors = {};

  const title = (form.title || '').trim();
  if (!title) errors.title = 'Title is required.';
  else if (title.length > 120) errors.title = 'Title must be at most 120 characters.';

  const amount = Number(form.amount);
  if (form.amount === '' || form.amount === null || form.amount === undefined) {
    errors.amount = 'Amount is required.';
  } else if (Number.isNaN(amount) || amount <= 0) {
    errors.amount = 'Amount must be a positive number.';
  } else if (amount >= 1000000000) {
    errors.amount = 'Amount is too large.';
  }

  if (!ALLOWED_TYPES.includes(form.type)) errors.type = 'Invalid type.';

  if (!form.category) errors.category = 'Category is required.';

  if (form.description && form.description.length > 500) {
    errors.description = 'Description must be at most 500 characters.';
  }

  if (!form.transaction_date) {
    errors.transaction_date = 'Transaction date is required.';
  } else if (Number.isNaN(new Date(form.transaction_date).getTime())) {
    errors.transaction_date = 'Please enter a valid date.';
  }

  return errors;
}


export function parseApiError(err) {
  if (err && Array.isArray(err.details)) {
    const fieldErrors = {};
    err.details.forEach(d => { fieldErrors[d.field] = d.message; });
    return { message: err.details[0]?.message || err.message, fieldErrors };
  }
  return { message: err?.message || 'Something went wrong. Please try again.', fieldErrors: {} };
}
