import {
  BehaviorSubject,
  filter,
  first,
  map,
  scan,
  startWith,
  Subject,
  switchMap,
  take,
  timer,
  withLatestFrom,
} from "rxjs";
import { isNullish } from "remeda";
import { produce } from "immer";
import type { Letter, Score } from "./service.types.ts";

class AppService {
  static #instance: AppService;

  private constructor() {}

  static getInstance(): AppService {
    if (!AppService.#instance) AppService.#instance = new AppService();
    return AppService.#instance;
  }

  #testText: string =
    "the sky turns bright with gentle colors as morning rises over the horizon people walk slowly through narrow streets carrying bags filled with hopes and memories children laugh while chasing shadows across the quiet park birds sing above the trees creating music that feels endless flowers sway in the wind sharing soft whispers with the earth rivers flow with calm strength reminding hearts of peace time moves steadily like an invisible thread holding everything together dreams appear in open minds shaping new journeys every step becomes part of a greater path leading forward into unknown possibilities with courage and light";

  keyboardEventsSubject$ = new Subject<KeyboardEvent>();

  testTextSubject$ = new BehaviorSubject<string>(this.#testText);

  gameData = this.testTextSubject$.pipe(
    map<string, Letter[][]>((x) =>
      x.split(" ").map((w) => {
        const letters = w.split("");
        return letters.map((letter) => ({
          char: letter,
          success: false,
          error: false,
        }));
      }),
    ),
    switchMap((initial) =>
      this.keyboardEventsSubject$.pipe(
        startWith(null),
        filter((event) => {
          if (isNullish(event)) {
            return true;
          }
          return (
            /^[a-z]$/i.test(event.key) ||
            event.key === " " ||
            event.key === "Backspace"
          );
        }),
        scan(
          (acc, curr) =>
            produce(acc, (draft) => {
              const [wordIdx, letterIdx] = draft.current;
              const prevLetterIdx = letterIdx - 1;
              const letter = draft.items[wordIdx][letterIdx];

              if (isNullish(curr)) {
                return;
              }
              if (curr.key === " ") {
                draft.current = [wordIdx + 1, 0];
                draft.count.words += 1;
                return;
              }
              if (curr.key === "Backspace") {
                if (prevLetterIdx < 0) {
                  draft.current = [
                    wordIdx - 1,
                    draft.items[wordIdx - 1].length,
                  ];
                  return;
                }
                if (draft.items[wordIdx][prevLetterIdx].intruder) {
                  draft.items[wordIdx].splice(prevLetterIdx, 1);
                  draft.current = [wordIdx, prevLetterIdx];
                  return;
                }
                draft.items[wordIdx][prevLetterIdx].success = false;
                draft.items[wordIdx][prevLetterIdx].error = false;
                draft.current = [wordIdx, prevLetterIdx];
                return;
              }

              if (isNullish(letter)) {
                draft.items[wordIdx][letterIdx] = {
                  char: curr.key,
                  success: false,
                  error: true,
                  intruder: true,
                };
                draft.current[1] += 1;
                return;
              }

              draft.items[wordIdx][letterIdx].success =
                letter.char === curr.key;
              draft.items[wordIdx][letterIdx].error = letter.char !== curr.key;
              draft.current[1] += 1;
              draft.count.letters += 1;
            }),
          { items: initial, current: [0, 0], count: { words: 0, letters: 0 } },
        ),
      ),
    ),
  );

  timer$ = this.keyboardEventsSubject$.pipe(
    first(),
    switchMap(() =>
      timer(0, 1000).pipe(
        take(31),
        map((x) => 30 - x),
      ),
    ),
  );

  score$ = this.timer$.pipe(
    filter((x) => x < 30),
    withLatestFrom(this.gameData.pipe(map((x) => x.count))),
    map(([time, count]) => {
      return {
        time,
        wordsPerMinute: Math.trunc((count.words / (30 - time)) * 60),
        lettersPerMinute: Math.trunc((count.letters / (30 - time)) * 60),
      };
    }),
    scan<Score, Score[]>(
      (acc, curr) =>
        produce(acc, (draft) => {
          draft.push(curr);
        }),
      [],
    ),
  );

  onKeyPress = (event: KeyboardEvent) => {
    this.keyboardEventsSubject$.next(event);
  };
}

export const appService = AppService.getInstance();
