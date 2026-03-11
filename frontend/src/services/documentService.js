import API from "../api/axios";

export const getDocuments = async (params) => {
  const { data } = await API.get("/documents", { params });
  return data.data;
};

export const uploadDocument = async (doc) => {
  const { data } = await API.post("/documents", doc);
  return data.data;
};

export const updateDocument = async (id, doc) => {
  const { data } = await API.put(`/documents/${id}`, doc);
  return data.data;
};

export const deleteDocument = async (id) => {
  const { data } = await API.delete(`/documents/${id}`);
  return data;
};

export const approveDocument = async (id, status) => {
  const { data } = await API.put(`/documents/${id}/approve`, { status });
  return data.data;
};

export const changeDocumentStatus = async (id, status) => {
  const { data } = await API.put(`/documents/${id}/status`, { status });
  return data.data;
};
