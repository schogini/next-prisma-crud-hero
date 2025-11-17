"use client";

import { useEffect, useState } from "react";

type Post = {
  id: number;
  title: string;
  content?: string | null;
  published: boolean;
  createdAt: string;
};

export default function HomePage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  async function load() {
    const res = await fetch("/api/posts", { cache: "no-store" });
    const data = await res.json();
    setPosts(data);
  }

  useEffect(() => {
    load();
  }, []);

  async function createPost(e: React.FormEvent) {
    e.preventDefault();
    await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, content })
    });
    setTitle("");
    setContent("");
    await load();
  }

  async function togglePublish(id: number, current: boolean) {
    await fetch(`/api/posts/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !current })
    });
    await load();
  }

  async function del(id: number) {
    await fetch(`/api/posts/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <main style={{ padding: "2rem", maxWidth: 800, margin: "0 auto" }}>
      <h1>Lab 5 – Basic CRUD UI</h1>

      <form onSubmit={createPost} style={{ margin: "1rem 0" }}>
        <div>
          <input
            placeholder="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ width: "100%", padding: "0.5rem" }}
            required
          />
        </div>
        <div>
          <textarea
            placeholder="Content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            style={{ width: "100%", marginTop: "0.5rem", padding: "0.5rem" }}
          />
        </div>
        <button type="submit" style={{ marginTop: "0.5rem", padding: "0.5rem 1rem" }}>
          Create
        </button>
      </form>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {posts.map((p) => (
          <li
            key={p.id}
            style={{
              border: "1px solid #ddd",
              padding: "0.75rem",
              borderRadius: 8,
              marginBottom: "0.5rem"
            }}
          >
            <b>
              #{p.id} {p.title}
            </b>{" "}
            {p.published ? " (Published)" : " (Draft)"}
            <p>{p.content}</p>
            <button onClick={() => togglePublish(p.id, p.published)}>
              {p.published ? "Unpublish" : "Publish"}
            </button>{" "}
            <button onClick={() => del(p.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </main>
  );
}
