import { useState, useEffect, useRef } from "react";
import "./App.css";
import AdminDashboard from "./AdminDashboard";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [role, setRole] = useState(localStorage.getItem("role"));

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [modules, setModules] = useState([]);
  const [message, setMessage] = useState("");

  const [messages, setMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedFilters, setSelectedFilters] = useState({});

  const messagesEndRef = useRef(null);

  // Auto scroll chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // ---------------- LOGIN ----------------
  const handleLogin = async () => {
    try {
      const formData = new URLSearchParams();
      formData.append("username", username);
      formData.append("password", password);

      const response = await fetch("http://127.0.0.1:8000/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: formData,
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.access_token);
        localStorage.setItem("role", data.role);

        setToken(data.access_token);
        setRole(data.role);
        setMessage("");
      } else {
        setMessage(data.detail || "Login failed");
      }
    } catch (error) {
      setMessage("Server error");
    }
  };

  // ---------------- LOGOUT ----------------
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    setToken(null);
    setRole(null);
    setSelectedModule(null);
    setMessages([]);
    setCurrentQuestion(null);
    setSelectedFilters({});
  };

  // ---------------- FETCH MODULES ----------------
  const fetchModules = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/bot/modules", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setModules(data);
      } else {
        setMessage("Failed to load modules");
      }
    } catch (error) {
      setMessage("Server error");
    }
  };

  useEffect(() => {
    if (token && role !== "ADMIN") {
      fetchModules();
    }
  }, [token]);

  // ---------------- START FLOW ----------------
  const startFlow = async (moduleId) => {
    setSelectedModule(moduleId);

    const response = await fetch(
      `http://127.0.0.1:8000/bot/module/${moduleId}/start`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (response.ok) {
      setCurrentQuestion(data);
      setMessages([{ sender: "bot", text: data.question_text }]);
    } else {
      setMessage("Failed to start flow");
    }
  };

  // ---------------- HANDLE ANSWER ----------------
  const handleAnswer = async (option) => {
    setSelectedFilters((prev) => ({
      ...prev,
      [currentQuestion.id]: option,
    }));

    setMessages((prev) => [...prev, { sender: "user", text: option }]);

    const response = await fetch(
      `http://127.0.0.1:8000/bot/next?question_id=${currentQuestion.id}&selected_option=${option}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setMessage("Flow error");
      return;
    }

    if (data.message === "Flow ended") {
      setCurrentQuestion(null);
      return;
    }

    setCurrentQuestion(data);
    setMessages((prev) => [
      ...prev,
      { sender: "bot", text: data.question_text },
    ]);
  };

  // ---------------- DONE (Preview) ----------------
  const handleDone = async () => {
    const response = await fetch(
      "http://127.0.0.1:8000/bot/preview-from-flow",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          question_id: currentQuestion.id,
          filters: selectedFilters,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      setMessage("Preview failed");
      return;
    }

    setMessages((prev) => [
      ...prev,
      { sender: "bot", text: `Preview: ${data.masked_value}` },
    ]);
  };

  // ================= LOGIN SCREEN =================
  if (!token) {
    return (
      <div style={{ padding: "40px" }}>
        <h2>Enterprise Data Bot Login</h2>

        <input
          type="text"
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
          style={{ display: "block", marginBottom: "10px", padding: "8px" }}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
          style={{ display: "block", marginBottom: "10px", padding: "8px" }}
        />

        <button onClick={handleLogin}>Login</button>
        <p style={{ color: "red" }}>{message}</p>
      </div>
    );
  }

  // ================= ADMIN DASHBOARD =================
  if (role === "ADMIN") {
    return <AdminDashboard token={token} onLogout={handleLogout} />;
  }

  // ================= USER BOT UI =================
  return (
    <div>
      <div className="navbar">
        <h2>Enterprise Data Bot</h2>
        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </div>

      <div className="main-container">
        {!selectedModule && (
          <div className="stack-container">
            <h2>Please Select Stack</h2>
            <div className="stack-buttons">
              {modules.map((module) => (
                <button
                  key={module.id}
                  className="stack-btn"
                  onClick={() => startFlow(module.id)}
                >
                  {module.name}
                </button>
              ))}
            </div>
          </div>
        )}

        {selectedModule && (
          <div className="chat-box">
            <button
              className="back-btn"
              onClick={() => setSelectedModule(null)}
            >
              ← Back
            </button>

            <div className="messages">
              {messages.map((msg, index) => (
                <div key={index} className={`message-row ${msg.sender}`}>
                  <div className="message-bubble">{msg.text}</div>
                </div>
              ))}
              <div ref={messagesEndRef}></div>
            </div>

            {currentQuestion && currentQuestion.options && (
              <div className="options">
                {currentQuestion.options.map((option, index) => (
                  <button
                    key={index}
                    className="option-btn"
                    onClick={() => handleAnswer(option)}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}

            {currentQuestion && (
              <div style={{ marginTop: "20px" }}>
                <button onClick={handleDone}>Done</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default App;