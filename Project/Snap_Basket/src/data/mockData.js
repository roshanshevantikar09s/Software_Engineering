export const PROMO_CODES = {
  FRESH20: { code: 'FRESH20', type: 'percent', value: 20, minSubtotal: 299, label: '20% off orders over ₹299' },
  SNAP100: { code: 'SNAP100', type: 'fixed', value: 100, minSubtotal: 599, label: '₹100 off orders over ₹599' },
  FREEDEL: { code: 'FREEDEL', type: 'shipping', value: 0, minSubtotal: 0, label: 'Free express delivery' },
};

export const TESTIMONIALS = [
  {
    id: 1,
    name: 'Ananya Deshmukh',
    role: 'Weekly Shopper · Bengaluru',
    quote:
      'SnapBasket delivers Ratnagiri mangoes, fresh malai paneer, and daily sabzi in under 20 minutes. Everything arrives crisp and chilled.',
    rating: 5,
    avatar: 'AD',
  },
  {
    id: 2,
    name: 'Vikram Malhotra',
    role: 'Home Chef · Mumbai',
    quote:
      'From Tata Sampann masalas to aged India Gate basmati rice, the quality and prices beat my local supermarket every single week.',
    rating: 5,
    avatar: 'VM',
  },
  {
    id: 3,
    name: 'Meera Krishnan',
    role: 'Nutritionist · Hyderabad',
    quote:
      'Love how cleanly organized all 15 aisles are—dry fruits, breakfast oats, cold-pressed juices, and snacks all in one smooth basket.',
    rating: 5,
    avatar: 'MK',
  },
];
