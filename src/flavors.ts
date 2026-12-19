export const flavors = [
  {
    id: 'watermelon',
    name: 'Watermelon',
    lines: ['Water', 'Melon'],
    color: '#ff91a9',
    hue: 0,
    copy: 'Juicy watermelon with a cool mint finish. A little slice of summer in every chew.',
  },
  {
    id: 'lemon',
    name: 'Lemon',
    lines: ['Sour', 'Lemon'],
    color: '#ffda49',
    hue: 55,
    copy: 'A sharp burst of lemon with a mellow citrus finish. Just enough sour to make you smile.',
  },
  {
    id: 'blueberry',
    name: 'Blueberry',
    lines: ['Blue', 'Berry'],
    color: '#9eafff',
    hue: 236,
    copy: 'Ripe blueberries with a tangy twist. Sweet up front, a little wild at the finish.',
  },
  {
    id: 'mint',
    name: 'Mint',
    lines: ['Cool', 'Mint'],
    color: '#68e0c3',
    hue: 162,
    copy: 'Crisp spearmint with an icy peppermint kick. A fresh breeze in your back pocket.',
  },
  {
    id: 'apple',
    name: 'Apple',
    lines: ['Green', 'Apple'],
    color: '#bce76b',
    hue: 87,
    copy: 'The bright, tart snap of a green apple. A juicy first bite that keeps on going.',
  },
].map(({ id, ...flavor }) => {
  const fruit = '/art/' + id + '-fruit.webp'
  const extra = '/art/' + id + '-extra.webp'
  const wholeInBack = id === 'blueberry' || id === 'apple'
  return {
    id,
    ...flavor,
    tin: '/art/' + id + '.webp',
    rear: wholeInBack ? extra : fruit,
    front: id === 'watermelon' ? '/art/wedge-fruit.webp' : wholeInBack ? fruit : extra,
  }
})
