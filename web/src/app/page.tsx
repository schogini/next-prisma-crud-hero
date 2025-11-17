"use client";

import { useEffect, useMemo, useState } from "react";

type Post = {
  id: number;
  title: string;
  content?: string | null;
  published: boolean;
  createdAt: string;
  updatedAt: string;
};

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"all" | "published" | "draft">("all");

  const filtered = useMemo(() => {
    let data = posts;
    if (status !== "all") {
      const want = status === "published";
      data = data.filter((p) => p.published === want);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      data = data.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.content ?? "").toLowerCase().includes(q)
      );
    }
    return data;
  }, [posts, query, status]);

  async function load() {
    try {
      setLoading(true);
      const res = await fetch("/api/posts", { cache: "no-store" });
      const data = await res.json();
      setPosts(data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function createPost(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, content })
      });
      setTitle("");
      setContent("");
      await load();
    } finally {
      setCreating(false);
    }
  }

  async function togglePublish(id: number, current: boolean) {
    await fetch(`/api/posts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !current })
    });
    await load();
  }

  async function deletePost(id: number) {
    await fetch(`/api/posts/${id}`, { method: "DELETE" });
    await load();
  }

  function startEdit(p: Post) {
    setEditingId(p.id);
    setTitle(p.title);
    setContent(p.content ?? "");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function submitEdit(e: React.FormEvent) {
    e.preventDefault();
    if (editingId == null) return;
    await fetch(`/api/posts/${editingId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content })
    });
    setEditingId(null);
    setTitle("");
    setContent("");
    await load();
  }

  function cancelEdit() {
    setEditingId(null);
    setTitle("");
    setContent("");
  }

  return (
    <div className="grid gap-6">
      <section className="card">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-xl font-semibold">
            {editingId ? "Edit Post" : "Create a New Post"}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <input
              className="input w-56"
              placeholder="Search title or content…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="input w-40"
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
            >
              <option value="all">All</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <button onClick={load} className="btn btn-outline">
              Refresh
            </button>
          </div>
        </div>

        <form
          onSubmit={editingId ? submitEdit : createPost}
          className="grid gap-3 md:grid-cols-2"
        >
          <div>
            <label className="mb-1 block text-sm font-medium">Title</label>
            <input
              className="input"
              placeholder="e.g. Launch Notes"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              maxLength={140}
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Content</label>
            <textarea
              className="input min-h-[120px]"
              placeholder="Write something amazing…"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            />
          </div>

          <div className="md:col-span-2 flex items-center gap-2">
            {editingId ? (
              <>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={cancelEdit}
                >
                  Cancel
                </button>
              </>
            ) : (
              <button
                type="submit"
                className="btn btn-primary"
                disabled={creating}
              >
                {creating ? "Creating…" : "Create Post"}
              </button>
            )}
            {loading && <span className="text-muted">Loading…</span>}
          </div>
        </form>
      </section>

      <section className="grid gap-3">
        {filtered.length === 0 ? (
          <div className="card text-center text-muted">
            {loading ? "Loading posts…" : "No posts yet. Create your first one!"}
          </div>
        ) : (
          <div className="grid gap-3">
            {filtered.map((p) => (
              <article key={p.id} className="card">
                <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-lg font-semibold">
                        {p.title}
                      </h3>
                      {p.published ? (
                        <span className="badge badge-green">Published</span>
                      ) : (
                        <span className="badge badge-amber">Draft</span>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-3 text-sm text-gray-600">
                      {p.content || "—"}
                    </p>
                    <p className="mt-2 text-xs text-muted">
                      #{p.id} • Created{" "}
                      {new Date(p.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      className="btn btn-outline"
                      onClick={() => startEdit(p)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-outline"
                      onClick={() => togglePublish(p.id, p.published)}
                    >
                      {p.published ? "Unpublish" : "Publish"}
                    </button>
                    <button
                      className="btn btn-primary"
                      onClick={() => deletePost(p.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
