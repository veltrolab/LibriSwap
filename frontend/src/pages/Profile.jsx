import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiCall } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { formatPrice, cn } from '../lib/utils';
import {
  Award,
  MapPin,
  ShieldCheck,
  BookOpen,
  History,
  Settings,
  Trash2,
  ChevronRight,
  Plus,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, profile, setProfile } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('gallery');
  const [myBooks, setMyBooks] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [address, setAddress] = useState(profile?.location?.address || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setAddress(profile.location?.address || '');
    }
  }, [profile]);

  useEffect(() => {
    if (user?.uid) {
      fetchProfileData();
    }
  }, [user]);

  const fetchProfileData = async () => {
    setLoading(true);
    try {
      const [booksData, ordersData] = await Promise.all([
        apiCall(`/books?sellerId=${user.uid}`),
        apiCall('/orders').catch(() => []),
      ]);
      setMyBooks(Array.isArray(booksData) ? booksData : []);
      setOrders(Array.isArray(ordersData) ? ordersData : []);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBook = async (bookId) => {
    try {
      await apiCall(`/books/${bookId}`, { method: 'DELETE' });
      setMyBooks((prev) => prev.filter((b) => b.id !== bookId));
      toast.success('Listing removed from your gallery');
    } catch (error) {
      toast.error('Failed to delete listing');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await apiCall('/users/profile', {
        method: 'PATCH',
        body: JSON.stringify({
          displayName,
          location: {
            ...(profile?.location || {}),
            address,
          },
        }),
      });
      setProfile({ ...updated, uid: updated.uid || updated.id || updated._id });
      toast.success('Collector profile updated');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10 animate-in pb-20">
      {/* Dark Header Card */}
      <section className="bg-stone-900 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="flex items-center gap-6">
          <div className="relative">
            <div className="w-24 h-24 bg-white text-stone-900 rounded-3xl flex items-center justify-center text-3xl font-bold shadow-lg">
              {profile?.displayName?.[0]?.toUpperCase() || 'C'}
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-md">
              <ShieldCheck className="w-5 h-5 text-stone-900" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-3xl md:text-4xl font-bold">
              {profile?.displayName || 'Collector'}
            </h1>
            <p className="text-stone-400 text-sm">{profile?.email}</p>
            <div className="flex flex-wrap gap-3 pt-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-semibold text-amber-300">
                <Award className="w-3.5 h-3.5" /> {profile?.loyaltyPoints || 0} Collector Points
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/10 rounded-full text-xs font-medium text-stone-300">
                <MapPin className="w-3.5 h-3.5" />{' '}
                {profile?.location?.address || 'Local Collector Hub'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row md:flex-col gap-3 w-full md:w-auto">
          <button
            onClick={() => setActiveTab('settings')}
            className="px-6 py-3 bg-white text-stone-900 rounded-full text-xs font-bold hover:bg-stone-100 transition-colors"
          >
            Manage Profile
          </button>
          <button
            onClick={() => navigate('/sell')}
            className="px-6 py-3 bg-stone-800 text-white border border-stone-700 rounded-full text-xs font-bold hover:bg-stone-700 transition-colors flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> List New Book
          </button>
        </div>
      </section>

      {/* Tabs */}
      <div className="border-b border-stone-200 flex gap-8 overflow-x-auto">
        {[
          { id: 'gallery', label: 'My Gallery', icon: BookOpen },
          { id: 'orders', label: 'Order History', icon: History },
          { id: 'settings', label: 'Account Systems', icon: Settings },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={cn(
              'pb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-widest border-b-2 transition-colors whitespace-nowrap',
              activeTab === tab.id
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-400 hover:text-stone-700'
            )}
          >
            <tab.icon className="w-4 h-4" /> {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'gallery' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading ? (
            <p className="text-stone-400 italic">Loading your gallery...</p>
          ) : myBooks.length > 0 ? (
            myBooks.map((book) => (
              <div
                key={book.id}
                className="bg-white rounded-3xl border border-stone-200 overflow-hidden shadow-sm hover:shadow-xl transition-all"
              >
                <Link to={`/book/${book.id}`} className="block relative aspect-[4/3] bg-stone-100">
                  <img
                    src={
                      book.coverUrl ||
                      book.images?.[0] ||
                      'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80'
                    }
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={cn(
                      'absolute top-4 right-4 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest',
                      book.status === 'available'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-stone-200 text-stone-600'
                    )}
                  >
                    {book.status}
                  </span>
                </Link>
                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-stone-900 truncate">
                      {book.title}
                    </h3>
                    <p className="text-stone-500 text-xs">{book.author}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-lg font-bold text-stone-900">
                      {formatPrice(book.price)}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleDeleteBook(book.id)}
                        className="p-2 text-red-500 bg-red-50 hover:bg-red-100 rounded-full transition-colors"
                        title="Remove Listing"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <Link
                        to={`/book/${book.id}`}
                        className="p-2 bg-stone-900 text-white rounded-full hover:bg-stone-800 transition-colors"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full py-16 text-center space-y-4 bg-white rounded-3xl border border-stone-200">
              <p className="text-stone-500 italic">You haven't listed any volumes yet.</p>
              <Link
                to="/sell"
                className="inline-block px-6 py-3 bg-stone-900 text-white rounded-full text-xs font-bold uppercase tracking-widest"
              >
                List Your First Book
              </Link>
            </div>
          )}
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length > 0 ? (
            orders.map((order) => (
              <div
                key={order.id}
                className="bg-white p-6 rounded-3xl border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="font-mono text-xs text-stone-400">
                    Order #{order.id?.slice(-8)}
                  </p>
                  <p className="font-bold text-stone-900">
                    {order.bookId?.title || 'Literary Volume'}
                  </p>
                  <p className="text-xs text-stone-500">
                    {new Date(order.createdAt).toLocaleDateString()} •{' '}
                    <span className="uppercase">{order.paymentMethod}</span>
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-bold text-lg text-stone-900">
                    {formatPrice(order.amount)}
                  </span>
                  <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-[10px] font-bold uppercase tracking-widest">
                    {order.status}
                  </span>
                </div>
              </div>
            ))
          ) : (
            <div className="py-16 text-center bg-white rounded-3xl border border-stone-200 text-stone-500 italic">
              No acquisitions recorded yet.
            </div>
          )}
        </div>
      )}

      {activeTab === 'settings' && (
        <form
          onSubmit={handleSaveProfile}
          className="max-w-xl bg-white p-8 rounded-[2.5rem] border border-stone-200 shadow-sm space-y-6"
        >
          <h2 className="font-display text-2xl font-bold text-stone-900">Account Systems</h2>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
              Collector Alias
            </label>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl p-4 focus:ring-2 focus:ring-stone-900 outline-none"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
              Gallery Address
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="City, Locality"
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl p-4 focus:ring-2 focus:ring-stone-900 outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-4 bg-stone-900 text-white rounded-full font-bold text-sm hover:bg-stone-800 transition-colors disabled:opacity-50"
          >
            {saving ? 'Updating...' : 'Save Preferences'}
          </button>
        </form>
      )}
    </div>
  );
}
