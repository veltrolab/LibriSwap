import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiCall } from '../lib/api';
import { useAuth } from '../hooks/useAuth';
import { Camera, MapPin, BookOpen, User, Tag, Sparkles, DollarSign, FileText, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const GENRES = ['Fiction', 'Non-Fiction', 'Sci-Fi', 'Mystery', 'Romance', 'Fantasy', 'Biography', 'Textbook'];
const CONDITIONS = ['New', 'Excellent', 'Good', 'Fair'];

export default function SellBook() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [genre, setGenre] = useState('Fiction');
  const [condition, setCondition] = useState('Good');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [coverUrl, setCoverUrl] = useState('');

  const handleImageFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !author || !price) {
      toast.error('Please fill in title, author, and price');
      return;
    }

    setLoading(true);
    try {
      const created = await apiCall('/books', {
        method: 'POST',
        body: JSON.stringify({
          title,
          author,
          genre,
          condition,
          price: Number(price),
          description,
          coverUrl,
          images: coverUrl ? [coverUrl] : [],
          sellerLocation: profile?.location || {
            lat: 28.6139,
            lng: 77.209,
            address: 'Local Collector Hub',
          },
        }),
      });
      toast.success('Treasure curated and listed!');
      navigate(`/book/${created.id}`);
    } catch (error) {
      toast.error(error.message || 'Failed to publish listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-12 animate-in pb-20">
      <header className="text-center space-y-3">
        <h1 className="font-display text-5xl font-bold text-stone-900 tracking-tight">
          Curate a New Request
        </h1>
        <p className="text-stone-500 max-w-lg mx-auto text-sm leading-relaxed">
          Share your literary treasures with other discerning collectors.
          Provide detailed provenance to attract the right buyer.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Left: Cover Upload & Seller Invariant */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-stone-100/80 border-2 border-dashed border-stone-300 rounded-[2.5rem] aspect-[3/4] flex flex-col items-center justify-center p-6 text-center relative overflow-hidden group">
            {coverUrl ? (
              <>
                <img
                  src={coverUrl}
                  alt="Cover preview"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <label className="cursor-pointer px-5 py-2.5 bg-white text-stone-900 rounded-full text-xs font-bold uppercase tracking-widest shadow-lg">
                    Change Image
                    <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
                  </label>
                </div>
              </>
            ) : (
              <label className="cursor-pointer flex flex-col items-center space-y-3 text-stone-500 hover:text-stone-900 transition-colors">
                <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center shadow-sm">
                  <Camera className="w-7 h-7" />
                </div>
                <span className="text-[11px] font-bold uppercase tracking-widest">
                  Upload Cover Image
                </span>
                <input type="file" accept="image/*" onChange={handleImageFile} className="hidden" />
              </label>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-stone-400">
              Or Paste Cover Image URL
            </label>
            <input
              type="url"
              value={coverUrl.startsWith('data:') ? '' : coverUrl}
              onChange={(e) => setCoverUrl(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="w-full bg-white border border-stone-200 rounded-2xl px-4 py-3 text-sm focus:ring-2 focus:ring-stone-900 outline-none"
            />
          </div>

          <div className="p-6 bg-white rounded-3xl border border-stone-200 space-y-2 shadow-sm">
            <h3 className="font-bold text-stone-900 text-sm">Seller Invariant</h3>
            <div className="flex items-center gap-2 text-xs text-stone-500">
              <span className="w-2.5 h-2.5 bg-green-500 rounded-full flex-shrink-0" />
              <span>
                Listed from{' '}
                <strong className="text-stone-900">
                  {profile?.location?.address || 'Your Current Location'}
                </strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Details Form */}
        <div className="lg:col-span-7 bg-white p-8 md:p-10 rounded-[2.5rem] border border-stone-200 shadow-xl space-y-6">
          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-stone-400">
              <BookOpen className="w-3.5 h-3.5" /> Book Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Great Gatsby"
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl p-4 focus:ring-2 focus:ring-stone-900 outline-none transition-all"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-stone-400">
              <User className="w-3.5 h-3.5" /> Author
            </label>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="F. Scott Fitzgerald"
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl p-4 focus:ring-2 focus:ring-stone-900 outline-none transition-all"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-stone-400">
                <Tag className="w-3.5 h-3.5" /> Genre
              </label>
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-2xl p-4 focus:ring-2 focus:ring-stone-900 outline-none transition-all"
              >
                {GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-stone-400">
                <Sparkles className="w-3.5 h-3.5" /> Condition
              </label>
              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="w-full bg-stone-50 border border-stone-200 rounded-2xl p-4 focus:ring-2 focus:ring-stone-900 outline-none transition-all"
              >
                {CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-stone-400">
              <DollarSign className="w-3.5 h-3.5" /> Price (INR)
            </label>
            <input
              type="number"
              min="1"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="499"
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl p-4 focus:ring-2 focus:ring-stone-900 outline-none transition-all"
              required
            />
          </div>

          <div className="space-y-2">
            <label className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-stone-400">
              <FileText className="w-3.5 h-3.5" /> Description & History
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the edition, any signed pages, and overall provenance..."
              className="w-full bg-stone-50 border border-stone-200 rounded-2xl p-4 focus:ring-2 focus:ring-stone-900 outline-none transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-stone-900 text-white rounded-full font-bold text-lg hover:bg-stone-800 transition-all shadow-xl flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Publish to LibriSwap'}
          </button>
        </div>
      </form>
    </div>
  );
}
