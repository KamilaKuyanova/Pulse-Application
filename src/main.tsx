import { createRoot } from "react-dom/client";
import App from "./app/App.tsx";
import { AuthProvider } from "./app/context/AuthContext";
import { ProProvider } from "./app/context/ProContext";
import "./styles/index.css";

createRoot(document.getElementById("root")!).render(
  <AuthProvider>
    <ProProvider>
      <App />
    </ProProvider>
  </AuthProvider>
);
  