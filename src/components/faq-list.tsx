"use client";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
type Item = { id: string; question: string; answer: string };
export function FaqList({ items }: { items: Item[] }) {
  const [active, setActive] = useState<string | null>(null);
  return (
    <div className="faq-list">
      {items.map((item) => (
        <article
          className={active === item.id ? "faq-item open" : "faq-item"}
          key={item.id}
        >
          <button
            aria-expanded={active === item.id}
            onClick={() => setActive(active === item.id ? null : item.id)}
          >
            <span>{item.question}</span>
            <ChevronDown size={16} />
          </button>
          {active === item.id && <p>{item.answer}</p>}
        </article>
      ))}
    </div>
  );
}
