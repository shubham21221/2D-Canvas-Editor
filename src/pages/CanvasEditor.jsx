import React, { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import * as fabricNamespace from "fabric";
const fabric = fabricNamespace.fabric || fabricNamespace;

function CanvasEditor() {
  const { canvasId } = useParams();
  const canvasRef = useRef(null);
  const fabricRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState("#483c3cff");
  const [isLoading, setIsLoading] = useState(true);
  const [canvasData, setCanvasData] = useState(null);

  useEffect(() => {
    const loadCanvasData = () => {
      setIsLoading(true);
      try {
        const stored = localStorage.getItem(`canvas_${canvasId}`);
        if (stored) setCanvasData(stored);
      } catch (err) {
        console.error("Error loading canvas:", err);
      } finally {
        setIsLoading(false);
      }
    };
    loadCanvasData();
  }, [canvasId]);

  useEffect(() => {
    if (isLoading) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width: window.innerWidth * 0.9,
      height: window.innerHeight * 0.8,
      backgroundColor: "#f0f0f0",
    });
    fabricRef.current = canvas;

    if (canvasData) {
      canvas.loadFromJSON(canvasData, () => {
        setTimeout(() => canvas.renderAll(), 0);
      });
    }

    const handleKeyDown = (e) => {
      if (e.key === "Delete" || e.key === "Backspace") {
        const activeObjects = canvas.getActiveObjects();
        if (activeObjects.length > 0) {
          activeObjects.forEach((obj) => canvas.remove(obj));
          canvas.discardActiveObject().renderAll();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (canvas) canvas.dispose();
    };
  }, [isLoading, canvasData]);

  const addRect = () => {
    if (!fabricRef.current) return;
    const rect = new fabric.Rect({
      left: 100,
      top: 100,
      fill: color,
      width: 100,
      height: 100,
    });
    fabricRef.current.add(rect);
    fabricRef.current.renderAll();
  };

  const addCircle = () => {
    if (!fabricRef.current) return;
    const circle = new fabric.Circle({
      left: 150,
      top: 150,
      fill: color,
      radius: 50,
    });
    fabricRef.current.add(circle);
    fabricRef.current.renderAll();
  };

  const addText = () => {
    if (!fabricRef.current) return;
    const text = new fabric.Textbox("Edit me", {
      left: 200,
      top: 200,
      fill: color,
      fontSize: 20,
      width: 150,
    });
    fabricRef.current.add(text);
    fabricRef.current.renderAll();
  };

  const toggleDrawing = () => {
    if (!fabricRef.current) return;
    const canvas = fabricRef.current;
    const newMode = !canvas.isDrawingMode;
    canvas.isDrawingMode = newMode;

    if (newMode) {
      if (!canvas.freeDrawingBrush) {
        canvas.freeDrawingBrush = new fabric.PencilBrush(canvas);
      }
      canvas.freeDrawingBrush.color = color;
      canvas.freeDrawingBrush.width = 3;
    }

    setIsDrawing(newMode);
  };

  const handleColorChange = (e) => {
    if (!fabricRef.current) return;
    const newColor = e.target.value;
    setColor(newColor);

    const canvas = fabricRef.current;
    const activeObjects = canvas.getActiveObjects();

    if (activeObjects.length > 0) {
      activeObjects.forEach((obj) => obj.set("fill", newColor));
      canvas.renderAll();
    }

    if (canvas.isDrawingMode && canvas.freeDrawingBrush) {
      canvas.freeDrawingBrush.color = newColor;
    }
  };

  const saveCanvas = () => {
    if (!fabricRef.current) return;
    try {
      const canvasJSON = fabricRef.current.toJSON();
      localStorage.setItem(`canvas_${canvasId}`, JSON.stringify(canvasJSON));
      alert("Canvas saved successfully!");
    } catch (error) {
      console.error("Error saving canvas:", error);
      alert("Failed to save canvas.");
    }
  };

  if (isLoading) {
    return (
      <div
        style={{
          height: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#fff",
          backgroundImage: "url('/background.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        Loading Canvas...
      </div>
    );
  }

  return (
    <div
      style={{
        height: "100vh",
        width: "100%",
        backgroundImage: "url('/image.jpg')", // 🔹 Replace with your image
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        color: "#fff",
      }}
    >
      {/* Overlay for contrast */}
      <div
        style={{
          width: "100%",
          background: "rgba(58, 49, 119, 0.6)",
          padding: "10px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <h2 style={{ margin: 10 }}>🎨 2D Canvas Editor</h2>
          <button onClick={addRect} style={btnStyle}>
            Rectangle
          </button>
          <button onClick={addCircle} style={btnStyle}>
            Circle
          </button>
          <button onClick={addText} style={btnStyle}>
            Text
          </button>
          <button
            onClick={toggleDrawing}
            style={{
              ...btnStyle,
              backgroundColor: isDrawing ? "#ff9800" : "#007bff",
            }}
          >
            {isDrawing ? "Exit Pen" : "Pen Tool"}
          </button>
          <input
            type="color"
            value={color}
            onChange={handleColorChange}
            title="Select color"
            style={{ marginLeft: "10px", cursor: "pointer" }}
          />
        </div>
        <button onClick={saveCanvas} style={saveBtnStyle}>
          💾 Save
        </button>
      </div>

      <main
        style={{
          flex: 1,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          padding: "20px",
        }}
      >
        <canvas ref={canvasRef} />
      </main>
    </div>
  );
}

// 🎨 Reusable button styles
const btnStyle = {
  marginLeft: "10px",
  padding: "8px 14px",
  backgroundColor: "#007bff",
  border: "none",
  borderRadius: "6px",
  color: "white",
  cursor: "pointer",
  fontSize: "14px",
  transition: "0.3s",
};

const saveBtnStyle = {
  padding: "10px 18px",
  backgroundColor: "#00b3ffff",
  border: "none",
  borderRadius: "6px",
  color: "white",
  fontSize: "16px",
  cursor: "pointer",
};

export default CanvasEditor;
