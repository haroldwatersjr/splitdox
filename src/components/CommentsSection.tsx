import React, { useEffect, useState } from 'react';
import { Star, MessageSquare, Trash2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';

interface Comment {
  id: string;
  user_id: string;
  content: string;
  rating: number;
  is_approved: boolean;
  created_at: string;
}

export function CommentsSection() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [rating, setRating] = useState(5);
  const [loading, setLoading] = useState(false);
  const [showAuthPrompt, setShowAuthPrompt] = useState(false);
  const { user, isAdmin } = useAuth();

  useEffect(() => {
    fetchComments();
  }, [isAdmin]);

  const fetchComments = async () => {
    try {
      const query = supabase
        .from('comments')
        .select('*')
        .order('created_at', { ascending: false });

      if (!isAdmin) {
        query.eq('is_approved', true);
      }

      const { data, error } = await query;

      if (error) throw error;
      setComments(data || []);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!user) {
      setShowAuthPrompt(true);
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from('comments').insert({
        user_id: user.id,
        content: newComment,
        rating,
      });

      if (error) throw error;

      setNewComment('');
      setRating(5);
      await fetchComments();
    } catch (error) {
      console.error('Error submitting comment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (commentId: string) => {
    try {
      const { error } = await supabase
        .from('comments')
        .delete()
        .eq('id', commentId);

      if (error) throw error;
      await fetchComments();
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  const toggleApproval = async (commentId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('comments')
        .update({ is_approved: !currentStatus })
        .eq('id', commentId);

      if (error) throw error;
      await fetchComments();
    } catch (error) {
      console.error('Error updating comment:', error);
    }
  };

  return (
    <div className="bg-white py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-[#203167] mb-4" style={{ fontFamily: "'Playfair Display', serif" }}>
            Community Feedback
          </h2>
          <p className="text-lg text-gray-600" style={{ fontFamily: "'Lora', serif" }}>
            Share your experience with SplitDox™ Beta
          </p>
        </div>

        <div className="bg-gray-50 rounded-2xl p-6 mb-8 border-2 border-gray-200">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#203167] mb-2" style={{ fontFamily: "'Lora', serif" }}>
                Your Rating
              </label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="transition hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= rating ? 'fill-[#C6A451] text-[#C6A451]' : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label htmlFor="comment" className="block text-sm font-medium text-[#203167] mb-2" style={{ fontFamily: "'Lora', serif" }}>
                Your Feedback
              </label>
              <textarea
                id="comment"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C6A451] focus:border-transparent"
                placeholder="Tell us what you think about SplitDox..."
                required
              />
            </div>

            {showAuthPrompt && (
              <div className="bg-blue-50 text-blue-700 px-4 py-3 rounded-lg text-sm" style={{ fontFamily: "'Lora', serif" }}>
                Please sign in to leave a comment
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !user}
              className="w-full px-6 py-3 bg-[#C6A451] text-[#203167] rounded-lg hover:bg-[#d4b567] transition disabled:opacity-50 font-bold"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {loading ? 'Submitting...' : 'Submit Feedback'}
            </button>
          </form>
        </div>

        <div className="space-y-4">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className={`bg-white rounded-xl p-6 shadow-sm border-2 ${
                comment.is_approved ? 'border-gray-200' : 'border-yellow-200 bg-yellow-50'
              }`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-5 h-5 ${
                        star <= comment.rating ? 'fill-[#C6A451] text-[#C6A451]' : 'text-gray-300'
                      }`}
                    />
                  ))}
                </div>
                {isAdmin && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleApproval(comment.id, comment.is_approved)}
                      className={`px-3 py-1 text-xs rounded-md font-medium ${
                        comment.is_approved
                          ? 'bg-yellow-100 text-yellow-700 hover:bg-yellow-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {comment.is_approved ? 'Hide' : 'Approve'}
                    </button>
                    <button
                      onClick={() => handleDelete(comment.id)}
                      className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded-md hover:bg-red-200 font-medium"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
              <p className="text-gray-700 mb-2" style={{ fontFamily: "'Lora', serif" }}>
                {comment.content}
              </p>
              <p className="text-xs text-gray-500" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
                {new Date(comment.created_at).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
