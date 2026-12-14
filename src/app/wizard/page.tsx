import type { Metadata } from "next";
import { Wizard } from "./Wizard";

export const metadata: Metadata = {
  title: "Supplement protocol quiz: find your stack in 60 seconds",
  description:
    "Answer a few questions about your training, race or goal and sleep. Get an evidence-graded supplement stack based on the Australian Institute of Sport framework.",
  alternates: { canonical: "/wizard" },
};

export default function WizardPage() {
  return (
    <section className="section">
      <div className="wrap">
        <Wizard />
      </div>
    </section>
  );
}
