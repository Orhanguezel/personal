import styles from './showcase.module.css';

export type PortfolioReviewData = {
  rating: number;
  body: string;
  language?: string;
};

const labels: Record<string, string> = {
  tr: 'Müşteri değerlendirmesi',
  de: 'Kundenbewertung',
  en: 'Customer review',
};

export default function PortfolioReview({ review, locale, showLabel = false }: {
  review: PortfolioReviewData;
  locale: string;
  showLabel?: boolean;
}) {
  const label = labels[locale] ?? labels.en;
  return (
    <div className={styles.review}>
      {showLabel && <h2 className="h5 mb-2">{label}</h2>}
      <span className={styles.reviewStars} role="img" aria-label={`${label} · ${review.rating} / 5`}>
        <span aria-hidden="true">{'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}</span>
      </span>
      {review.body && <blockquote lang={review.language}>{review.body}</blockquote>}
    </div>
  );
}
