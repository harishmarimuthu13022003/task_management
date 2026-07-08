/**
 * Format date string to readable calendar format
 * @param {string|Date} dateVal - date input
 * @returns {string} formatted date string
 */
export const formatDate = (dateVal) => {
  if (!dateVal) return '';
  const date = new Date(dateVal);
  if (isNaN(date.getTime())) return '';
  
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

/**
 * Check if a date is in the past compared to today (excluding hours/minutes)
 * @param {string|Date} dateVal - date input
 * @returns {boolean} true if overdue
 */
export const isOverdue = (dateVal) => {
  if (!dateVal) return false;
  const date = new Date(dateVal);
  if (isNaN(date.getTime())) return false;
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);
  
  return date < today;
};
