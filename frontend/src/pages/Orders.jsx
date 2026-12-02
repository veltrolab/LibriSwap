import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { apiCall } from '../lib/api';
import { formatPrice } from '../lib/utils';
import { Package, ArrowRight } from 'lucide-react';

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiCall('/orders')
      .then((data) => setOrders(Array.isArray(data) ? data : []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="h-[60vh] flex items-center justify-center text-stone-500">
        Loading acquisition history...
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in pb-20">
      <header className="space-y-2">
        <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
          Collector Ledger
        </p>
        <h1 className="font-display text-5xl font-bold text-stone-900 tracking-tight">
          Order History
        </h1>
      </header>

      {orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white p-6 rounded-3xl border border-stone-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6"
            >
              <div className="flex items-center gap-4">
                <div className="w-16 h-20 rounded-xl bg-stone-100 overflow-hidden flex-shrink-0">
                  {order.bookId?.coverUrl || order.bookId?.images?.[0] ? (
                    <img
                      src={order.bookId.coverUrl || order.bookId.images[0]}
                      alt={order.bookId.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400">
                      <Package className="w-6 h-6" />
                    </div>
                  )}
                </div>
                <div className="space-y-1">
                  <p className="font-mono text-[11px] text-stone-400">
                    Token #{order.id?.slice(-8)}
                  </p>
                  <h3 className="font-display text-xl font-bold text-stone-900">
                    {order.bookId?.title || 'Archived Volume'}
                  </h3>
                  <p className="text-xs text-stone-500">
                    {new Date(order.createdAt).toLocaleDateString()} •{' '}
                    <span className="uppercase">{order.paymentMethod}</span>
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <span className="text-xl font-bold text-stone-900">
                  {formatPrice(order.amount)}
                </span>
                <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-widest">
                  {order.status}
                </span>
                {order.bookId?.id && (
                  <Link
                    to={`/book/${order.bookId.id}`}
                    className="p-2 bg-stone-100 hover:bg-stone-200 rounded-full transition-colors"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-24 text-center bg-white rounded-[2.5rem] border border-stone-200 space-y-4">
          <Package className="w-12 h-12 text-stone-300 mx-auto" />
          <h2 className="font-display text-2xl font-bold text-stone-900">No orders yet</h2>
          <p className="text-stone-500 text-sm">
            Volumes you acquire from fellow collectors will appear here.
          </p>
          <Link
            to="/"
            className="inline-block px-8 py-3 bg-stone-900 text-white rounded-full text-xs font-bold uppercase tracking-widest"
          >
            Browse Discovery Feed
          </Link>
        </div>
      )}
    </div>
  );
}
