// Short Latin names for the categories in links (/shop/#bangles). A category the owner adds later
// works without a line here: its link carries the Arabic name.
const SLUGS = { غوايش: "bangles", أساور: "bracelets", أطقم: "sets", عقود: "necklaces" };
const ORDER = Object.keys(SLUGS);

export const categorySlug = (name) => SLUGS[name] || name.replace(/\s+/g, "-");

export const sortCategories = (names) =>
  [...names].sort((a, b) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99));
