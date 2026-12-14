import { useState } from 'react';
import { GlassCard, SectionHeader } from '../components/UI';
import { useSocialPosts } from '../hooks/useData';
import { getTimeAgo } from '../lib/utils';

export function SocialPage() {
  const { posts, loading: postsLoading } = useSocialPosts();
  const [newPost, setNewPost] = useState('');
  const [localPosts, setLocalPosts] = useState<typeof posts>([]);

  const allPosts = [...localPosts, ...posts];

  return (
    <div className="space-y-10 px-4 md:px-8">
      <SectionHeader
        title="Social"
        subtitle="Travel together, experience more"
        accent="from-orange-600 to-amber-500"
      />

      {/* Create Post */}
      <GlassCard hover={false} className="p-5">
        <h4 className="text-gray-900 font-semibold mb-3">Share your experience</h4>
        <div className="flex gap-3">
          <input
            className="flex-1 bg-orange-50/70 border border-orange-200 rounded-xl px-4 py-2.5 text-gray-900 placeholder-gray-400 outline-none text-sm focus:border-orange-500 transition"
            placeholder="What's happening in your travels?"
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
          />
          <button
            onClick={() => {
              if (newPost.trim()) {
                setLocalPosts([
                  {
                    id: `local-${Date.now()}`,
                    user_id: null,
                    city: 'Mangalore',
                    content: newPost,
                    likes_count: 0,
                    created_at: new Date().toISOString(),
                  },
                  ...localPosts,
                ]);
                setNewPost('');
              }
            }}
            className="bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold hover:opacity-90 transition shadow-sm"
          >
            Post
          </button>
        </div>
      </GlassCard>

      {/* Traveler Posts */}
      <div>
        <h3 className="text-gray-900 font-bold text-xl mb-4">Traveler Posts</h3>
        {postsLoading ? (
          <div className="flex justify-center py-12">
            <div className="w-8 h-8 animate-spin rounded-full border-2 border-orange-200 border-t-orange-600" />
          </div>
        ) : allPosts.length === 0 ? (
          <GlassCard hover={false} className="p-8 text-center text-gray-500">
            <div className="text-3xl mb-3">📝</div>
            <div>No posts yet. Be the first to share!</div>
          </GlassCard>
        ) : (
          <div className="space-y-4">
            {allPosts.map((p) => (
              <GlassCard key={p.id} hover={false} className="p-5">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 flex items-center justify-center text-xs text-white font-bold">
                    {p.user_id ? 'U' : 'G'}
                  </div>
                  <div>
                    <div className="text-gray-900 font-semibold text-sm">
                      {p.user_id ? 'User' : 'Guest'}
                    </div>
                    <div className="text-gray-500 text-xs">
                      {p.city} · {getTimeAgo(p.created_at)}
                    </div>
                  </div>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">{p.content}</p>
                <div className="flex items-center gap-4 mt-3">
                  <button className="text-gray-500 hover:text-red-500 text-xs transition">
                    ♥ {p.likes_count}
                  </button>
                  <button className="text-gray-500 hover:text-orange-600 text-xs transition">
                    💬 Reply
                  </button>
                  <button className="text-gray-500 hover:text-orange-600 text-xs transition">
                    ↗ Share
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}