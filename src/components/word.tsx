import type { Letter } from "../service.types.ts";

export const Word = ({ word, idx }: { word: Letter[]; idx: number }) => {
  return (
    <div className={"flex gap-1"}>
      {word.map((x, i) => (
        <div
          className={"text-gray-600"}
          style={{
            color: x.success ? "#d6d2d2" : x.error ? "#994242" : undefined,
          }}
          key={`letter-${i}`}
          id={`letter-${idx}-${i}`}
        >
          {x.char}
        </div>
      ))}
    </div>
  );
};
