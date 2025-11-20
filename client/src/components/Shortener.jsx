import { useState } from "react";
import axios from "axios";

export default function Shortener() {
  const [url, setUrl] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setShortUrl("");

    if (!url.trim()) {
      setError("Please enter a valid URL");
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post("http://localhost:5000/shorten", {
        originalUrl: url,
      });

      setShortUrl(response.data.shortUrl);
    } catch (err) {
      console.error(err);
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center mt-10 px-4">
      <h1 className="text-3xl font-bold mb-6 text-gray-800">
        URL Shortener
      </h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white shadow-lg p-6 rounded-xl w-full max-w-lg"
      >
        <label
          htmlFor="urlInput"
          className="block text-gray-700 font-medium mb-2"
        >
          Enter URL to shorten
        </label>

        <input
          id="urlInput"
          name="urlInput"
          type="text"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600 mb-4"
        />

        {error && (
          <p className="text-red-500 text-sm mb-3">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`w-full bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition ${
            loading ? "opacity-50 cursor-not-allowed" : ""
          }`}
        >
          {loading ? "Processing..." : "Shorten URL"}
        </button>
      </form>

      {shortUrl && (
        <div
          className="mt-6 bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded-lg w-full max-w-lg"
        >
          <p className="font-medium">Short URL:</p>
          <a
            href={shortUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-600 font-semibold break-all"
          >
            {shortUrl}
          </a>
        </div>
      )}
    </div>
  );
}
