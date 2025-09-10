import { useEffect } from "react";

import { useObservableState } from "observable-hooks";
import { appService } from "./service.ts";
import { Word } from "./components/word.tsx";
import { Cursor } from "./components/cursor.tsx";
import { Score } from "./components/score.tsx";
import { Timer } from "./components/timer.tsx";
import { isNullish } from "remeda";
import { LoadingOverlay } from "./components/loading-overlay.tsx";

export const App = () => {
  const gameData = useObservableState(appService.gameData);
  const timer = useObservableState(appService.timer$, 30);

  useEffect(() => {
    window.addEventListener("keydown", appService.onKeyPress);
    return () => window.removeEventListener("keydown", appService.onKeyPress);
  }, []);

  if (isNullish(gameData)) {
    return <LoadingOverlay />;
  }

  if (timer === 0) {
    return <Score />;
  }

  return (
    <>
      <Timer />
      <div
        className={"flex justify-center mt-50 w-full h-full overflow-hidden"}
      >
        <div className={"flex gap-3 w-[80%] text-3xl flex-wrap max-h-[200px]"}>
          {gameData.items.map((w, i) => (
            <Word word={w} key={`word-${i}`} idx={i} />
          ))}
        </div>
        <Cursor />
      </div>
    </>
  );
};
