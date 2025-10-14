import { CharacterType } from 'src/database/entities/cards/card.entity';

export interface RMInfo {
  count: number;
  pages: number;
  next: string | null;
  prev: string | null;
}

export interface RMApiResponse<T> {
  info: RMInfo;
  results: T[];
}

//character
export interface RMCharacter {
  id: number;
  name: string;
  status: string;
  species: CharacterType;
  type: string;
  gender: string;
  origin: {
    name: string;
    url: string;
  };
  location: {
    name: string;
    url: string;
  };
  image: string;
  episode: string[];
  url: string;
  created: string;
}

export interface RMLocation {
  id: number;
  name: string;
  type: string;
  dimension: string;
  residents: string[];
  url: string;
  created: string;
}

export interface RMEpisode {
  id: number;
  name: string;
  air_date: string;
  episode: string;
  characters: string[];
  url: string;
  created: string;
}
