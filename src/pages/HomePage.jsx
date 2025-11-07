import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function HomePage() {
  const [isCreating, setIsCreating] = useState(false);
  const navigate = useNavigate();

  const createNewCanvas = async () => {
    setIsCreating(true);
    try {
      // Generate a unique ID for the canvas
      const id =
        Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
      // Store an empty canvas JSON in localStorage
      localStorage.setItem(`canvas_${id}`, "{}");
      // Navigate to the new canvas page
      navigate(`/canvas/${id}`);
    } catch (error) {
      console.error("Error creating new canvas: ", error);
      alert("Failed to create a new canvas. Please try again.");
      setIsCreating(false);
    }
  };

  return (
    <div
      style={{
        height: "100vh",
        width: "100%",
        backgroundImage: "url('/image.jpg')", // 🔹 replace with your image file name
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Optional overlay for better text contrast */}
      <div
        style={{
          backgroundColor: "rgba(0, 0, 0, 0.5)",
          padding: "40px",
          borderRadius: "16px",
          textAlign: "center",
          color: "#ffffffff",
        }}
      >
        <h1 style={{ fontSize: "2rem", marginBottom: "20px" }}>
          🎨 Simple 2D Canvas Editor
        </h1>
        <button
          onClick={createNewCanvas}
          disabled={isCreating}
          style={{
            padding: "12px 24px",
            fontSize: "16px",
            border: "none",
            borderRadius: "8px",
            backgroundColor: isCreating ? "gray" : "#071412ff",
            color: "white",
            cursor: isCreating ? "not-allowed" : "pointer",
            transition: "background-color 0.3s ease",
          }}
        >
          {isCreating ? "Creating..." : "Create a New Canvas"}
        </button>
      </div>
    </div>
  );
}

export default HomePage;
