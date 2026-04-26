"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase";
import type { User } from "@supabase/supabase-js";

type Tweet = {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  user_email?: string;
};

export default function TimelinePage() {
  const router = useRouter();
  const supabase = createClient();

  const [user, setUser] = useState<User | null>(null);
  const [tweets, setTweets] = useState<Tweet[]>([]);
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");

  const fetchTweets = useCallback(async () => {
    const { data } = await supabase
      .from("tweets")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    if (data) setTweets(data);
  }, [supabase]);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) {
        router.push("/auth");
      } else {
        setUser(user);
        fetchTweets();
      }
    });
  }, [router, supabase, fetchTweets]);

  async function handlePost(e: React.FormEvent) {
    e.preventDefault();
    if (!content.trim() || !user) return;
    setPosting(true);
    setError("");

    const { error } = await supabase
      .from("tweets")
      .insert({ content: content.trim(), user_id: user.id });

    if (error) {
      setError("投稿に失敗しました: " + error.message);
    } else {
      setContent("");
      await fetchTweets();
    }
    setPosting(false);
  }

  async function handleDelete(id: string) {
    await supabase.from("tweets").delete().eq("id", id);
    setTweets((prev) => prev.filter((t) => t.id !== id));
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/auth");
  }

  function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleString("ja-JP", {
      month: "short", day: "numeric", hour: "2-digit", minute: "2-digit",
    });
  }

  const remaining = 280 - content.length;

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-black/80 backdrop-blur border-b border-gray-800 px-4 py-3 flex items-center justify-between">
        <span className="text-xl font-bold">XXX</span>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400 hidden sm:block">{user?.email}</span>
          <button
            onClick={handleLogout}
            className="text-sm px-3 py-1 rounded-full border border-gray-700 hover:bg-gray-900 transition"
          >
            ログアウト
          </button>
        </div>
      </header>

      <main className="max-w-xl mx-auto">
        {/* Post form */}
        <div className="border-b border-gray-800 px-4 py-4">
          <form onSubmit={handlePost}>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="いまどうしてる？"
              maxLength={280}
              rows={3}
              className="w-full bg-transparent text-white placeholder-gray-500 text-lg resize-none focus:outline-none"
            />
            {error && <p className="text-red-400 text-sm mt-1">{error}</p>}
            <div className="flex items-center justify-end gap-3 mt-2">
              <span className={`text-sm ${remaining < 20 ? "text-red-400" : "text-gray-500"}`}>
                {remaining}
              </span>
              <button
                type="submit"
                disabled={posting || !content.trim() || content.length > 280}
                className="px-4 py-1.5 rounded-full bg-sky-500 text-white font-bold hover:bg-sky-400 transition disabled:opacity-50"
              >
                {posting ? "投稿中..." : "つぶやく"}
              </button>
            </div>
          </form>
        </div>

        {/* Timeline */}
        <div>
          {tweets.length === 0 && (
            <p className="text-center text-gray-500 py-12">まだつぶやきはないべ</p>
          )}
          {tweets.map((tweet) => (
            <article key={tweet.id} className="border-b border-gray-800 px-4 py-4">
              <div className="flex justify-between items-start gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-8 h-8 rounded-full bg-gray-700 flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {(tweet.user_email ?? tweet.user_id).charAt(0).toUpperCase()}
                    </div>
                    <span className="text-gray-400 text-sm truncate">
                      {tweet.user_id === user?.id ? user.email : tweet.user_id.slice(0, 8) + "..."}
                    </span>
                    <span className="text-gray-600 text-xs flex-shrink-0">{formatDate(tweet.created_at)}</span>
                  </div>
                  <p className="text-white whitespace-pre-wrap break-words ml-10">{tweet.content}</p>
                </div>
                {tweet.user_id === user?.id && (
                  <button
                    onClick={() => handleDelete(tweet.id)}
                    className="text-gray-600 hover:text-red-400 text-xs flex-shrink-0 mt-1"
                    title="削除"
                  >
                    ✕
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </main>
    </div>
  );
}
