export interface Letter {
  char: string;
  success: boolean;
  error: boolean;
  intruder?: boolean;
}

export interface Score {
  time: number;
  wordsPerMinute: number;
  lettersPerMinute: number;
}
