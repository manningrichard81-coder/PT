import Link from "next/link";
import { GOALS } from "@/data/goals";
import { publicImg } from "@/lib/public-img";

export function GoalTiles() {
  return (
    <div className="goals">
      {GOALS.map((g) => {
        const img = publicImg(g.img);
        return (
          <Link key={g.word} href={g.href} className="goal">
            {img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={img} alt={`${g.label} athlete`} loading="lazy" />
            ) : (
              <span className="goal-ph" aria-hidden />
            )}
            <span className="goal-word">{g.word}</span>
            <span className="goal-label">{g.label} →</span>
          </Link>
        );
      })}
    </div>
  );
}
