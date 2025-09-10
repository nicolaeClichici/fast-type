import { useObservableState } from "observable-hooks";
import { appService } from "../service.ts";

export const Timer = () => {
  const timer = useObservableState(appService.timer$, 30);

  return (
    <div
      className={
        "absolute font-light text-white text-3xl top-[100px] left-1/2 -translate-1/2 tracking-wider"
      }
    >
      {timer}
    </div>
  );
};
