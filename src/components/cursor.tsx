import { useEffect, useState } from "react";
import { useObservableState } from "observable-hooks";
import { appService } from "../service.ts";

export const Cursor = () => {
  const gameData = useObservableState(appService.gameData);

  const [position, setPosition] = useState<(number | undefined)[]>([0, 0]);

  useEffect(() => {
    if (!gameData?.current) {
      return;
    }
    const current = gameData.current;
    const pos = document
      .getElementById(`letter-${current[0]}-${current[1]}`)
      ?.getBoundingClientRect();

    if (pos) {
      setPosition([pos?.x, pos?.y]);
    } else {
      const lastLetterPos = document
        .getElementById(`letter-${current[0]}-${current[1] - 1}`)
        ?.getBoundingClientRect();

      setPosition([
        (lastLetterPos?.x || 0) + (lastLetterPos?.width || 0) + 3,
        lastLetterPos?.y,
      ]);
    }
  }, [gameData]);

  return (
    <div
      className={
        "w-0.75 h-7.5 bg-orange-300 animate-cursor rounded-sm absolute"
      }
      style={{
        left: `${(position[0] || 0) - 3}px`,
        top: `${(position[1] || 0) + 4}px`,
      }}
    ></div>
  );
};
