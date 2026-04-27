import axios from "axios";

const API_BASE = "http://localhost:5002/api";

export async function uploadResume(file) {
  try {
    const formData = new FormData();
    formData.append("resume", file); // ⚠️ backend field name same hona chahiye

    const response = await axios.post(
      `${API_BASE}/resumes/upload`,
      formData,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("accessToken")}`,
        },
      }
    );

    return {
      ok: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Upload Error:", error.response);

    return {
      ok: false,
      message:
        error.response?.data?.message || "Upload failed",
    };
  }
}