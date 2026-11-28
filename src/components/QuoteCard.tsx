import type { Quote } from '../data/quotes';

interface QuoteCardProps {
  quote: Quote;
  motto: string;
  onRefresh: () => void;
}

export function QuoteCard({ quote, motto, onRefresh }: QuoteCardProps) {
  return (
    <div className="quote-card">
      <div className="quote-card__glow" aria-hidden="true" />
      <button
        type="button"
        className="quote-card__refresh"
        onClick={onRefresh}
        aria-label="Другая цитата"
        title="Другая цитата"
      >
        <svg viewBox="0 0 24 24" width="18" height="18">
          <path
            d="M20 12a8 8 0 1 1-2.34-5.66M20 4v4h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <div className="quote-card__mark">“</div>
      <p className="quote-card__text" key={quote.text}>
        {quote.text}
      </p>
      <p className="quote-card__author">— {quote.author}</p>
      <div className="quote-card__motto">{motto}</div>
    </div>
  );
}