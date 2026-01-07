
export enum Fruit {
  Strawberry = '🍓',
  Banana = '🍌',
  Lime = '🍋',
  Plum = '🫐'
}

export interface CardData {
  id: string;
  fruit: Fruit;
  count: number;
}

export enum PlayerType {
  Human = 'HUMAN',
  AI = 'AI'
}

export enum GameStatus {
  Lobby = 'LOBBY',
  Playing = 'PLAYING',
  GameOver = 'GAMEOVER'
}

export interface GameState {
  playerDeck: CardData[];
  aiDeck: CardData[];
  playerOpenPile: CardData[];
  aiOpenPile: CardData[];
  turn: PlayerType;
  status: GameStatus;
  winner: PlayerType | null;
  message: string;
}
