import { Link } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import { formatPrice } from '../lib/utils';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';

export default function Wishlist() {
  const { wishlist, toggleWishlist, addToCart } = useCart();

  return (
    <div className="space-y-10 animate-in pb-20">
      <header className="space-y-3">
        <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
          {wishlist.length} Saved Finds
        </p>
        <h1 className="font-display text-5xl font-bold text-stone-900 tracking-tight">
          Your Vault.
        </h1>
        <p className="text-stone-500 max-w-xl text-sm leading-relaxed">
          A curated list of treasures you've discovered across the network. Act fast—these volumes are singular.
        </p>
      </header>

      {wishlist.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {wishlist.map((book) => (
            <div
              key={book.id}
              className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-xl transition-all group"
            >
              <Link to={`/book/${book.id}`} className="block aspect-[3/4] bg-stone-100 overflow-hidden">
                <img
                  src={
                    book.coverUrl ||
                    book.images?.[0] ||
                    'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80'
                  }
                  alt={book.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </Link>
              <div className="p-6 space-y-4">
                <div>
                  <Link to={`/book/${book.id}`}>
                    <h3 className="font-display text-xl font-bold text-stone-900 line-clamp-1">
                      {book.title}
                    </h3>
                  </Link>
                  <p className="text-stone-500 text-sm">{book.author}</p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-xl font-bold text-stone-900">
                    {formatPrice(book.price)}
                  </span>
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleWishlist(book.id)}
                      className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-full transition-colors"
                      title="Remove from Vault"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => addToCart(book)}
                      className="p-2 bg-stone-900 text-white rounded-full hover:bg-stone-800 transition-colors"
                      title="Add to Cart"
                    >
                      <ShoppingCart className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-24 text-center bg-white rounded-[2.5rem] border border-stone-200 space-y-4">
          <div className="w-16 h-16 bg-stone-100 rounded-full flex items-center justify-center mx-auto text-stone-400">
            <Heart className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-bold text-stone-900">Your vault is empty</h2>
          <p className="text-stone-500 text-sm max-w-sm mx-auto">
            Save volumes while browsing the Discovery Feed to track them here.
          </p>
          <Link
            to="/"
            className="inline-block px-8 py-3 bg-stone-900 text-white rounded-full text-xs font-bold uppercase tracking-widest"
          >
            Explore Discovery Feed
          </Link>
        </div>
      )}
    </div>
  );
}
