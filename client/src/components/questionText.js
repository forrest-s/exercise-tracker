export const topicOf = ({ category, subcategory }) =>
  subcategory && subcategory.toLowerCase() !== 'other' ? `${category}, ${subcategory}` : category

export const count = (number, word) => `${number} ${word}${number === 1 ? '' : 's'}`
