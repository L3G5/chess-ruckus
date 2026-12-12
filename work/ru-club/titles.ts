// Russian and English titles, actors A and B, then whether they are teammates.
export const clubTitles = {
  twins:       ['Гуськом', 'Single File', 'p', 'p', true],
  chain:       ['Прикроешь?', 'Got My Back?', 'p', 'p', true],
  mirror:      ['Повторюшки', 'You Do It Too!', 'p', 'p', false],
  rim:         ['На краешке', 'Right on the Edge', 'n', 'k', true],
  stable:      ['Конь за коня', 'Knight for Knight', 'n', 'n', true],
  fianchetto:  ['Из-за плеча', 'Over Your Shoulder', 'b', 'p', true],
  pin:         ['Ни с места!', 'Don’t Budge!', 'b', 'n', false],
  battery:     ['Наискосок', 'On a Slant', 'b', 'q', true],
  connected:   ['Соседки', 'Hello, Neighbor!', 'r', 'r', true],
  openFile:    ['С ветерком', 'Full Speed Ahead', 'r', 'k', true],
  opposition:  ['Клетка на двоих', 'One Square for Two', 'k', 'k', false],
  early:       ['Спозаранку', 'Up with the Sun', 'q', 'n', true],
} as const
