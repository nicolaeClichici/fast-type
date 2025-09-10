import { last } from "remeda";
import { useObservableState } from "observable-hooks";
import { appService } from "../service.ts";

export const Score = () => {
  const score = useObservableState(appService.score$);

  return (
    <div className={"absolute w-full h-full top-0 left-0 bg-black/25"}>
      <div>{last(score!)!.wordsPerMinute} WPM</div>
      <div>{last(score!)!.lettersPerMinute} LPM</div>
    </div>
  );
};
