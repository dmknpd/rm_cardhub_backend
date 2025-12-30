export interface UserCardsStats {
  total: number;
  byRarity: {
    common: number;
    rare: number;
    epic: number;
    legendary: number;
  };
}
