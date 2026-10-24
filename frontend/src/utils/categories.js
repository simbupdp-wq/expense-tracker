export const expenseCategories = [
  'Groceries',
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Health',
  'Entertainment',
  'Rent',
  'Internet',
  'Laundry',
  'Other',
];

export const incomeCategories = [
  'Salary',
  'Bonus',
  'Gift',
  'Freelance',
  'Investment',
  'Pocket Money',
  'Other',
];

export const getCategoriesByType = (type) =>
  type === 'income' ? incomeCategories : expenseCategories;

export const capitalize = (str) =>
  str?.replace(/\b\w/g, (c) => c.toUpperCase()) || '';
