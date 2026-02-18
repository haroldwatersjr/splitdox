import { useState, useEffect } from 'react';
import { Star, X, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface StarRatingModalProps {
  onClose: () => void;
}

export function StarRatingModal({ onClose }: StarRatingModalProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async () => {
    if (rating === 0) return;

    setLoading(true);
    try {
      if (user) {
        await supabase.from('comments').insert({
          user_id: user.id,
          comment: comment || `Rated ${rating} stars`,
          rating: rating,
        });
      }
      setSubmitted(true);
      setTimeout(() => {
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Error submitting rating:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = () => {
    localStorage.setItem('splitdox_rating_skipped', 'true');
    onClose();
  };

  if (submitted) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 text-center animate-scale-in">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#11A851] rounded-full mb-4">
            <Sparkles className="w-8 h-8 text-white" />
          </div>
          <h3 className="text-2xl font-bold text-[#203167] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
            Thank You!
          </h3>
          <p className="text-gray-600" style={{ fontFamily: "'Lora', serif" }}>
            Your feedback helps us improve SplitDox™
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8 relative animate-scale-in">
        <button
          onClick={handleSkip}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-[#203167] rounded-full mb-4">
            <Star className="w-8 h-8 text-[#C6A451]" />
          </div>
          <h2 className="text-2xl font-bold text-[#203167] mb-2" style={{ fontFamily: "'Playfair Display', serif" }}>
            How's it working for you?
          </h2>
          <p className="text-gray-600 text-sm" style={{ fontFamily: "'Lora', serif" }}>
            Quick rating helps us improve the tool
          </p>
        </div>

        <div className="flex justify-center gap-2 mb-6">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="transition-transform hover:scale-110"
            >
              <Star
                className={`w-10 h-10 transition ${
                  star <= (hoveredRating || rating)
                    ? 'fill-[#C6A451] text-[#C6A451]'
                    : 'text-gray-300'
                }`}
              />
            </button>
          ))}
        </div>

        {rating > 0 && (
          <div className="mb-6 animate-scale-in">
            <label className="block text-sm font-medium text-[#203167] mb-2" style={{ fontFamily: "'Lora', serif" }}>
              Any quick thoughts? (optional)
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C6A451] focus:border-transparent transition resize-none"
              rows={3}
              placeholder="What do you think so far..."
              style={{ fontFamily: "'Lora', serif" }}
            />
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={handleSkip}
            className="flex-1 px-6 py-3 border-2 border-gray-200 text-gray-600 rounded-lg hover:bg-gray-50 transition font-medium"
            style={{ fontFamily: "'Lora', serif" }}
          >
            Skip
          </button>
          <button
            onClick={handleSubmit}
            disabled={rating === 0 || loading}
            className="flex-1 px-6 py-3 bg-[#C6A451] text-[#203167] rounded-lg hover:bg-[#d4b567] transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            {loading ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </div>
    </div>
  );
}
