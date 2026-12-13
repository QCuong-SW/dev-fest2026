const CATEGORIES = Object.freeze(['All', 'Savory', 'Sweet', 'Drinks']);

const SNACKS = Object.freeze([
  // Savory (3)
  Object.freeze({
    id: 'banh-trang-tron',
    name: 'Bánh Tráng Trộn',
    category: 'Savory',
    tagline: 'Chewy rice paper tossed with green mango, quail eggs, beef jerky & chili oil.',
    vibe: 'Tangy · Spicy · Street Classic',
    image: '/images/banh-trang-tron.png',
    alt: 'Bowl of Vietnamese Banh Trang Tron with shredded mango, quail eggs, jerky, and herbs'
  }),
  Object.freeze({
    id: 'crispy-takoyaki',
    name: 'Crispy Takoyaki',
    category: 'Savory',
    tagline: 'Golden octopus balls drizzled with savory glaze, creamy mayo & dancing bonito.',
    vibe: 'Hot · Umami · Crispy Outside',
    image: '/images/takoyaki.png',
    alt: 'Golden Japanese Takoyaki topped with takoyaki sauce, mayonnaise, and bonito flakes'
  }),
  Object.freeze({
    id: 'loaded-garlic-fries',
    name: 'Loaded Garlic Fries',
    category: 'Savory',
    tagline: 'Extra-crisp golden fries tossed in roasted garlic, parmesan & spicy orange aioli.',
    vibe: 'Crunchy · Garlicky · Shareable',
    image: '/images/loaded-fries.png',
    alt: 'Basket of crispy garlic parmesan fries served with spicy orange aioli dip'
  }),

  // Sweet (3)
  Object.freeze({
    id: 'mango-sticky-rice',
    name: 'Mango Sticky Rice',
    category: 'Sweet',
    tagline: 'Sun-ripened golden mango paired with glossy coconut sticky rice & toasted sesame.',
    vibe: 'Silky · Tropical · Sweet',
    image: '/images/mango-sticky-rice.png',
    alt: 'Plate of ripe sliced mango with glossy coconut sticky rice and toasted sesame'
  }),
  Object.freeze({
    id: 'matcha-cream-croffle',
    name: 'Matcha Cream Croffle',
    category: 'Sweet',
    tagline: 'Flaky caramelized croissant waffle crowned with velvety Uji matcha cream.',
    vibe: 'Buttery · Crisp · Earthy Sweet',
    image: '/images/matcha-croffle.png',
    alt: 'Caramelized golden croffle topped with whipped green matcha cream'
  }),
  Object.freeze({
    id: 'cinnamon-churros',
    name: 'Cinnamon Churros',
    category: 'Sweet',
    tagline: 'Warm cinnamon-sugar churros ready to dunk into rich dark chocolate sauce.',
    vibe: 'Warm · Spiced · Chocolatey',
    image: '/images/churros.png',
    alt: 'Stack of cinnamon-sugar churros next to a cup of melted dark chocolate dip'
  }),

  // Drinks (3)
  Object.freeze({
    id: 'brown-sugar-boba',
    name: 'Brown Sugar Boba',
    category: 'Drinks',
    tagline: 'Creamy chilled milk swirled with caramelized tiger stripes & chewy warm pearls.',
    vibe: 'Creamy · Caramel · Chewy',
    image: '/images/brown-sugar-boba.png',
    alt: 'Glass of iced brown sugar boba milk tea with caramelized stripes and tapioca pearls'
  }),
  Object.freeze({
    id: 'iced-peach-tea',
    name: 'Iced Peach Lemongrass Tea',
    category: 'Drinks',
    tagline: 'Bright amber iced tea infused with fragrant lemongrass, juicy peach & fresh mint.',
    vibe: 'Chilled · Fruity · Refreshing',
    image: '/images/peach-tea.png',
    alt: 'Tall glass of iced amber peach tea with peach slices and mint leaves'
  }),
  Object.freeze({
    id: 'salted-cream-coffee',
    name: 'Salted Cream Coffee',
    category: 'Drinks',
    tagline: 'Bold Vietnamese iced coffee topped with a thick cloud of velvety salted cream.',
    vibe: 'Bold · Sweet-Salty · Velvety',
    image: '/images/salted-cream-coffee.png',
    alt: 'Glass of Vietnamese iced salted cream coffee with dark espresso and thick foam'
  })
]);

function computeCounts(items) {
  const counts = { All: items.length, Savory: 0, Sweet: 0, Drinks: 0 };
  for (const item of items) {
    if (Object.hasOwn(counts, item.category)) {
      counts[item.category] += 1;
    }
  }
  return Object.freeze(counts);
}

const COUNTS = computeCounts(SNACKS);

export { CATEGORIES, SNACKS, COUNTS };
