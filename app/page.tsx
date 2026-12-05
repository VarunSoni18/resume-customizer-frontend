"use client";

import { useState } from "react";

import ResumeView from "./components/ResumeView";
import { downloadBlob } from "./lib/download";
import { toPlainText } from "./lib/resumeText";
import type { CustomizedResume } from "./types";


const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000";
const MIN_JD_LENGTH = 50;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

function formatSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function Home() {
  const [jd, setJd] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<CustomizedResume | null>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const picked = e.target.files?.[0] ?? null;
    setError("");
    setFile(null);
    if (!picked) return;

    if (!/\.(pdf|docx)$/i.test(picked.name)) {
      setError("Only PDF and DOCX files are supported.");
      e.target.value = "";
      return;
    }
    if (picked.size > MAX_FILE_SIZE) {
      setError("File is too large. Maximum size is 5 MB.");
      e.target.value = "";
      return;
    }
    setFile(picked);
  }

  async function handleSubmit() {
    setError("");

    if (jd.trim().length === 0) {
      setError("Please paste a job description.");
      return;
    }
    if (jd.trim().length < MIN_JD_LENGTH) {
      setError(`Job description is too short. Use at least ${MIN_JD_LENGTH} characters.`);
      return;
    }
    if (!file) {
      setError("Please upload your resume as a PDF or DOCX file.");
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const body = new FormData();
      body.append("jd_text", jd.trim());
      body.append("file", file);

      const res = await fetch(`${API_URL}/customize`, { method: "POST", body });
      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const detail =
          typeof data?.detail === "string"
            ? data.detail
            : "Something went wrong. Please try again.";
        setError(detail);
        return;
      }
      setResult(data);
    } catch (err) {
      if (err instanceof TypeError) {
        setError("Could not reach the server. Check your connection and try again.");
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  function handleDownloadTxt() {
    if (!result) return;
    const blob = new Blob([toPlainText(result)], { type: "text/plain;charset=utf-8" });
    downloadBlob(blob, "customized_resume.txt");
  }

  async function handleDownloadDocx() {
    if (!result) return;
    setError("");
    try {
      const res = await fetch(`${API_URL}/download/docx`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(result),
      });
      if (!res.ok) {
        setError("Could not create the DOCX file. Please try again.");
        return;
      }
      downloadBlob(await res.blob(), "customized_resume.docx");
    } catch {
      setError("Could not reach the server to create the DOCX file.");
    }
  }

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="text-3xl font-bold">Resume Customizer</h1>
        <p className="mt-2 text-gray-600">
          Paste a job description, upload your resume, and get a version tailored to the role.
        </p>

        <section className="mt-8 space-y-6 rounded-xl bg-white p-6 shadow-sm">
          <div>
            <label htmlFor="jd" className="block text-sm font-medium">
              Job description
            </label>
            <textarea
              id="jd"
              value={jd}
              onChange={(e) => setJd(e.target.value)}
              rows={10}
              placeholder="Paste the full job description here..."
              className="mt-2 w-full rounded-lg border border-gray-300 p-3 text-sm focus:border-blue-500 focus:outline-none"
            />
            <p className="mt-1 text-xs text-gray-500">{jd.trim().length} characters</p>
          </div>

          <div>
            <label htmlFor="resume" className="block text-sm font-medium">
              Resume (PDF or DOCX, max 5 MB)
            </label>
            <input
              id="resume"
              type="file"
              accept="application/pdf,.pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,.docx"
              onChange={handleFileChange}
              className="mt-2 block w-full text-sm"
            />
            {file && (
              <p className="mt-2 text-sm text-gray-700">
                {file.name} ({formatSize(file.size)})
              </p>
            )}
          </div>

          {error && (
            <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full rounded-lg bg-blue-600 px-4 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Customizing... this can take up to 30 seconds" : "Customize my resume"}
          </button>
        </section>

        {result && (
          <section className="mt-8 space-y-4">
            <div className="flex flex-wrap gap-3">
              <button
                onClick={handleDownloadTxt}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                Download .txt
              </button>
              <button
                onClick={handleDownloadDocx}
                className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium hover:bg-gray-100"
              >
                Download .docx
              </button>
            </div>
            <ResumeView resume={result} />
          </section>
        )}
      </div>
    </main>
  );
}