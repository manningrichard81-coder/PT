import { ANNOUNCEMENTS } from "@/data/goals";

export function Announcement() {
  const items = [...ANNOUNCEMENTS, ...ANNOUNCEMENTS];
  return (
    <div className="announce" role="region" aria-label="Offers">
      <div className="announce-track">
        {items.map((t, i) => (
          <span key={i} aria-hidden={i >= ANNOUNCEMENTS.length}>
            {t}
          </span>
        ))}
      </div>
    </div>
  );
}
