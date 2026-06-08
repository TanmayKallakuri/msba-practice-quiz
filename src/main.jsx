import React from "react";
import { createRoot } from "react-dom/client";
import MSBAQuiz from "./App.jsx";
import "./styles.css";

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <MSBAQuiz />
  </React.StrictMode>,
);
