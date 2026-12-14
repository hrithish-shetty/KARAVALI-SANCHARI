import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useCrowdReports, useReviews } from '../hooks/useData';
import type { CrowdLevel, TargetType } from '../lib/supabase';

interface PlaceEngagementModalProps {
  targetType: TargetType;
  targetId: string;
  targetName: string;
  city: string;
  enableCrowd?: boolean;
  initialTab?: 'reviews' | 'crowd';
  onClose: () => void;
}

const CROWD_LEVELS: CrowdLevel[] = ['Low', 'Moderate', 'High', 'Very High'];

const CROWD_BADGE_CLASS: Record<CrowdLevel, string> = {
  Low: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  Moderate: 'bg-amber-100 text-amber-800 border-amber-200',
  High: 'bg-orange-100 text-orange-700 border-orange-200',
  'Very High': 'bg-red-100 text-red-700 border-red-200',
};

export function PlaceEngagementModal({
  targetType,
  targetId,
  targetName,
  city,
  enableCrowd = false,
  initialTab = 'reviews',
  onClose,
}: PlaceEngagementModalProps) {
  const { user, profile, isAdmin } = useAuth();
  const [activeTab, setActiveTab] = useState<'reviews' | 'crowd'>(
    enableCrowd ? initialTab : 'reviews'
  );

  // Reviews state
  const { reviews, loading: reviewsLoading, submitReview, deleteReview } = useReviews(
    targetType,
    targetId
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  // Crowd state
  const { reports, loading: crowdLoading, submitReport, deleteReport } = useCrowdReports(
    enableCrowd ? targetId : undefined
  );
  const [crowdLevel, setCrowdLevel] = useState<CrowdLevel>('Moderate');
  const [waitingTime, setWaitingTime] = useState('Not applicable');
  const [crowdNotes, setCrowdNotes] = useState('');
  const [crowdError, setCrowdError] = useState<string | null>(null);
  const [submittingCrowd, setSubmittingCrowd] = useState(false);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setReviewError('Please sign in to post a review.');
      return;
    }
    if (!comment.trim()) {
      setReviewError('Please enter your review.');
      return;
    }

    setReviewError(null);
    setSubmittingReview(true);
    try {
      await submitReview({
        user_id: user.id,
        author_name:
          profile?.display_name ||
          (user.user_metadata?.display_name as string | undefined) ||
          user.email?.split('@')[0] ||
          'Traveler',
        target_type: targetType,
        target_id: targetId,
        target_name: targetName,
        rating,
        comment: comment.trim(),
      });
      setComment('');
      setRating(5);
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : 'Failed to submit review.');
    } finally {
      setSubmittingReview(false);
    }
  };

  const handleCrowdSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setCrowdError('Please sign in to report crowd levels.');
      return;
    }

    setCrowdError(null);
    setSubmittingCrowd(true);
    try {
      await submitReport({
        destination_id: targetId,
        place_name: targetName,
        city,
        user_id: user.id,
        reporter_name:
          profile?.display_name ||
          (user.user_metadata?.display_name as string | undefined) ||
          user.email?.split('@')[0] ||
          'Traveler',
        crowd_level: crowdLevel,
        waiting_time: waitingTime.trim() || 'Not applicable',
        notes: crowdNotes.trim() || undefined,
      });
      setCrowdNotes('');
      setWaitingTime('Not applicable');
    } catch (err) {
      setCrowdError(err instanceof Error ? err.message : 'Failed to submit crowd report.');
    } finally {
      setSubmittingCrowd(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-orange-200 bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-orange-100 pb-4">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-orange-600">
              {city} · {targetType}
            </div>
            <h3 className="text-xl font-bold text-gray-900">{targetName}</h3>
            {avgRating && (
              <div className="mt-1 text-xs text-gray-600">
                ★ <span className="font-semibold text-orange-600">{avgRating}</span> ({reviews.length}{' '}
                {reviews.length === 1 ? 'review' : 'reviews'})
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-orange-100"
          >
            ✕ Close
          </button>
        </div>

        {/* Tabs */}
        {enableCrowd && (
          <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl border border-orange-200 bg-orange-50/70 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('reviews')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                activeTab === 'reviews'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-gray-700 hover:text-orange-600'
              }`}
            >
              ★ Reviews ({reviews.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('crowd')}
              className={`rounded-lg py-2 text-xs font-semibold transition ${
                activeTab === 'crowd'
                  ? 'bg-orange-600 text-white shadow-sm'
                  : 'text-gray-700 hover:text-orange-600'
              }`}
            >
              👥 Live Crowd ({reports.length})
            </button>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="mt-5 space-y-5">
            <form onSubmit={handleReviewSubmit} className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/40 p-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-900">Write a Review</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`text-lg transition ${
                        star <= rating ? 'text-orange-500' : 'text-gray-300'
                      }`}
                      aria-label={`Rate ${star} stars`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share tips, best time to visit, or your experience..."
                className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-sm text-gray-900 focus:border-orange-500 focus:outline-none"
              />
              {reviewError && <p className="text-xs text-red-600">{reviewError}</p>}
              <button
                type="submit"
                disabled={submittingReview}
                className="w-full rounded-xl bg-orange-600 py-2 text-xs font-semibold text-white transition hover:bg-orange-700 disabled:opacity-50"
              >
                {submittingReview ? 'Posting...' : 'Post Review'}
              </button>
            </form>

            {reviewsLoading ? (
              <p className="py-4 text-center text-xs text-gray-500">Loading reviews...</p>
            ) : reviews.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">
                No reviews yet. Be the first traveler to share feedback!
              </p>
            ) : (
              <div className="space-y-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-orange-100 bg-white p-3.5 shadow-sm">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-sm font-semibold text-gray-900">{rev.author_name}</span>
                        <span className="ml-2 text-xs text-orange-500">
                          {'★'.repeat(rev.rating)}
                          {'☆'.repeat(5 - rev.rating)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-gray-400">
                          {new Date(rev.created_at).toLocaleDateString()}
                        </span>
                        {(user?.id === rev.user_id || isAdmin) && (
                          <button
                            type="button"
                            onClick={() => deleteReview(rev.id)}
                            className="text-[11px] text-red-500 hover:underline"
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="mt-1.5 text-sm text-gray-700">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Crowd Tab */}
        {activeTab === 'crowd' && enableCrowd && (
          <div className="mt-5 space-y-5">
            <form onSubmit={handleCrowdSubmit} className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/40 p-4">
              <div className="text-sm font-semibold text-gray-900">Report Current Crowd Level</div>
              <p className="text-xs text-gray-600">
                Reports expire automatically after 4 hours so visitors always see fresh conditions.
              </p>

              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {CROWD_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setCrowdLevel(lvl)}
                    className={`rounded-lg border px-2 py-2 text-xs font-semibold transition ${
                      crowdLevel === lvl
                        ? 'border-orange-600 bg-orange-600 text-white'
                        : 'border-orange-200 bg-white text-gray-700 hover:bg-orange-50'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Estimated Wait Time
                  </label>
                  <input
                    type="text"
                    value={waitingTime}
                    onChange={(e) => setWaitingTime(e.target.value)}
                    placeholder="e.g. 15 mins or Not applicable"
                    className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-gray-700">
                    Quick Note (Optional)
                  </label>
                  <input
                    type="text"
                    value={crowdNotes}
                    onChange={(e) => setCrowdNotes(e.target.value)}
                    placeholder="e.g. Parking full near gate"
                    className="w-full rounded-xl border border-orange-200 bg-white px-3 py-2 text-xs text-gray-900 focus:border-orange-500 focus:outline-none"
                  />
                </div>
              </div>

              {crowdError && <p className="text-xs text-red-600">{crowdError}</p>}

              <button
                type="submit"
                disabled={submittingCrowd}
                className="w-full rounded-xl bg-orange-600 py-2 text-xs font-semibold text-white transition hover:bg-orange-700 disabled:opacity-50"
              >
                {submittingCrowd ? 'Submitting...' : 'Submit Live Crowd Report'}
              </button>
            </form>

            {crowdLoading ? (
              <p className="py-4 text-center text-xs text-gray-500">Loading live reports...</p>
            ) : reports.length === 0 ? (
              <p className="py-6 text-center text-sm text-gray-500">
                No active crowd reports in the last 4 hours.
              </p>
            ) : (
              <div className="space-y-3">
                {reports.map((report) => (
                  <div key={report.id} className="rounded-xl border border-orange-100 bg-white p-3.5 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                          CROWD_BADGE_CLASS[report.crowd_level]
                        }`}
                      >
                        {report.crowd_level} Crowd
                      </span>
                      <div className="flex items-center gap-2 text-[11px] text-gray-400">
                        <span>{new Date(report.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        {(user?.id === report.user_id || isAdmin) && (
                          <button
                            type="button"
                            onClick={() => deleteReport(report.id)}
                            className="text-red-500 hover:underline"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="mt-2 text-xs text-gray-600">
                      Wait time: <span className="font-medium text-gray-900">{report.waiting_time || 'Not applicable'}</span> · Reported by{' '}
                      <span className="font-medium text-gray-800">{report.reporter_name || 'Traveler'}</span>
                    </div>
                    {report.notes && <p className="mt-1 text-xs text-gray-700">{report.notes}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
