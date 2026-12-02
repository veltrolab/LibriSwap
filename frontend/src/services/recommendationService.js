/**
 * Local AI-inspired recommendation engine that analyzes a collector's
 * purchased genres and authors to rank available books in the catalog.
 */
export async function getBookRecommendations(purchasedOrders = [], availableBooks = []) {
  if (!Array.isArray(availableBooks) || availableBooks.length === 0) {
    return [];
  }

  const purchasedIds = new Set(
    purchasedOrders.map((o) => o.bookId?.id || o.bookId?._id || o.bookId)
  );

  const genreWeights = {};
  const authorWeights = {};

  for (const order of purchasedOrders) {
    const book = order.bookId;
    if (book && typeof book === 'object') {
      if (book.genre) {
        genreWeights[book.genre] = (genreWeights[book.genre] || 0) + 2;
      }
      if (book.author) {
        authorWeights[book.author] = (authorWeights[book.author] || 0) + 3;
      }
    }
  }

  const candidates = availableBooks.filter(
    (b) => !purchasedIds.has(b.id || b._id) && b.status === 'available'
  );

  const scored = candidates.map((book) => {
    let score = 0;
    if (book.genre && genreWeights[book.genre]) {
      score += genreWeights[book.genre];
    }
    if (book.author && authorWeights[book.author]) {
      score += authorWeights[book.author];
    }
    // Slight recency / availability boost
    return { book, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, 4).map((entry) => entry.book);
}
