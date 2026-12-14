import { FAQS } from "@/data/goals";
import { JsonLd } from "./JsonLd";

export function Faq({ title = "Frequently asked questions" }: { title?: string }) {
  return (
    <div className="faq">
      <h2>{title}</h2>
      {FAQS.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQS.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
        }}
      />
    </div>
  );
}
