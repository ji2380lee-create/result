
import { Fruit, CardData } from './types';

export const FRUITS = [Fruit.Strawberry, Fruit.Banana, Fruit.Lime, Fruit.Plum];

export const generateDeck = (): CardData[] => {
  const deck: CardData[] = [];
  FRUITS.forEach(fruit => {
    // Standard Halli Galli distribution per fruit:
    // 5x 1-fruit, 3x 2-fruit, 3x 3-fruit, 2x 4-fruit, 1x 5-fruit
    const counts = [
      ...Array(5).fill(1),
      ...Array(3).fill(2),
      ...Array(3).fill(3),
      ...Array(2).fill(4),
      ...Array(1).fill(5)
    ];
    counts.forEach((count, idx) => {
      deck.push({
        id: `${fruit}-${count}-${idx}-${Math.random()}`,
        fruit,
        count
      });
    });
  });
  return shuffle(deck);
};

const shuffle = <T,>(array: T[]): T[] => {
  const newArr = [...array];
  for (let i = newArr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArr[i], newArr[j]] = [newArr[j], newArr[i]];
  }
  return newArr;
};
