"use client";

import { useState } from "react";

interface CaptureResponse {
  id: string | null;
  category: string;
  confidence: number;
  needsReview: boolean;
  message: string;
}

const defaultResponse: CaptureResponse = {
  id: null,
  category: "-",
  confidence: 0,
  needsReview: false,
  message: "Submit a note to see how it is routed."
};

export default function Home() {
  const [content, setContent] = useState("");
  const [source, setSource] = useState("manual");
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<CaptureResponse>(defaultResponse);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/capture", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ content, source })
      });

      const data = (await res.json()) as CaptureResponse;
      setResponse(data);
      if (res.ok) {
        setContent("");
      }
    } catch (error) {
      console.error(error);
      setResponse({
        id: null,
        category: "error",
        confidence: 0,
        needsReview: true,
        message: "Capture failed. Check the API logs for details."
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="card">
        <h1>Second Brain Capture</h1>
        <p>
          Send raw notes to the capture endpoint. The API will classify them into
          People, Projects, Ideas, or Admin and store them in Supabase.
        </p>

        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="source">Source</label>
            <input
              id="source"
              type="text"
              value={source}
              onChange={(event) => setSource(event.target.value)}
              placeholder="slack, email, meeting"
            />
          </div>
          <div>
            <label htmlFor="content">Note content</label>
            <textarea
              id="content"
              rows={6}
              value={content}
              onChange={(event) => setContent(event.target.value)}
              placeholder="Paste the raw note or idea here..."
              required
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? "Capturing..." : "Capture to Second Brain"}
          </button>
        </form>

        <div className="result">
          <strong>Latest routing result</strong>
          <span className="badge">{response.category}</span>
          <p>{response.message}</p>
          <p>
            Confidence: {(response.confidence * 100).toFixed(0)}% | Needs
            review: {response.needsReview ? "Yes" : "No"}
          </p>
        </div>

        <footer>
          Configure <code>NEXT_PUBLIC_SUPABASE_URL</code> and
          <code>SUPABASE_SERVICE_ROLE_KEY</code> before deploying on Vercel.
        </footer>
      </div>
    </main>
  );
}
