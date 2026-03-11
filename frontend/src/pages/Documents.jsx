import React, { useEffect, useState, useCallback } from "react";
import {
  getDocuments,
  uploadDocument,
  deleteDocument,
} from "../services/documentService";

const Documents = () => {
  const [documents, setDocuments] = useState([]);
  const [filename, setFilename] = useState("");
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState(null);

  // ✅ Get user role (example from localStorage)
  const user = JSON.parse(localStorage.getItem("user"));
  const isAdmin = user?.role === "admin";

  const loadDocuments = useCallback(async () => {
    setError(null);
    try {
      const data = await getDocuments();
      setDocuments(Array.isArray(data) ? data : []);
    } catch (err) {
      setDocuments([]);
      setError(
        err.response?.data?.message || err.message || "Failed to load documents."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDocuments();
    const interval = setInterval(loadDocuments, 5000);
    return () => clearInterval(interval);
  }, [loadDocuments]);

  const handleUpload = async (e) => {
    e.preventDefault();
    const name = filename?.trim();
    if (!name) return;

    setUploading(true);
    setError(null);

    try {
      await uploadDocument({
        filename: name,
        fileType: "pdf",
      });

      setFilename("");
      await loadDocuments();
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Upload failed."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) return;

    setDeletingId(id);
    setError(null);

    try {
      await deleteDocument(id);
      setDocuments((prev) => prev.filter((doc) => doc._id !== id));
    } catch (err) {
      setError(
        err.response?.data?.message || err.message || "Delete failed."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleStatusChange = async (id, status) => {
    if (!id) return;

    setProcessingId(id);
    setError(null);

    try {
      const res = await fetch(`/api/documents/${id}/${status}`, {
        method: "PUT",
      });

      if (!res.ok) throw new Error("Status update failed");

      setDocuments((prev) =>
        prev.map((doc) =>
          doc._id === id ? { ...doc, status: status } : doc
        )
      );
    } catch (err) {
      setError(err.message || "Status update failed.");
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Documents</h1>

      {/* Upload */}
      <div className="card p-5 mb-6">
        <form onSubmit={handleUpload} className="flex gap-3">
          <input
            type="text"
            placeholder="Invoice.pdf"
            className="input-base"
            value={filename}
            onChange={(e) => setFilename(e.target.value)}
            disabled={uploading}
          />

          <button
            type="submit"
            className="btn-primary"
            disabled={uploading || !filename?.trim()}
          >
            {uploading ? "Uploading…" : "Upload"}
          </button>
        </form>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-8 text-center">Loading...</div>
        ) : (
          <table className="w-full text-left">
            <thead>
              <tr className="border-b">
                <th className="p-4">Filename</th>
                <th className="p-4">Status</th>
                <th className="p-4">OCR</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody>
              {documents.map((doc) => (
                <tr key={doc._id} className="border-b">
                  <td className="p-4">{doc.filename}</td>

                  <td className="p-4">{doc.status}</td>

                  <td className="p-4">{doc.ocrStatus}</td>

                  <td className="p-4 text-right space-x-2">

                    {/* ✅ Only Admin can see Approve Reject */}
                    {isAdmin && (
                      <>
                        <button
                          onClick={() =>
                            handleStatusChange(doc._id, "approved")
                          }
                          className="bg-green-500 text-white px-3 py-1 rounded text-sm"
                        >
                          Approve
                        </button>

                        <button
                          onClick={() =>
                            handleStatusChange(doc._id, "rejected")
                          }
                          className="bg-yellow-500 text-white px-3 py-1 rounded text-sm"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {/* Delete button */}
                    <button
                      onClick={() => handleDelete(doc._id)}
                      className="bg-red-500 text-white px-3 py-1 rounded text-sm"
                    >
                      Delete
                    </button>

                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

export default Documents;