import React, { useState } from "react";

function UserDashboard({ token }) {
  const [messages, setMessages] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(null);

  const moduleId = 1; // Temporary (VKD etc later dynamic)

  const startFlow = async () => {
    const response = await fetch(
      `http://127.0.0.1:8000/bot/module/${moduleId}/start`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    const data = await response.json();

    setCurrentQuestion(data);

    setMessages([
      { sender: "bot", text: data.question_text }
    ]);
  };

  const handleAnswer = async (option) => {
    // Add user message
    setMessages((prev) => [
      ...prev,
      { sender: "user", text: option }
    ]);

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

    if (data.message === "Flow ended") {
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Flow Completed." }
      ]);
      return;
    }

    setCurrentQuestion(data);

    setMessages((prev) => [
      ...prev,
      { sender: "bot", text: data.question_text }
    ]);
  };

  return (
    <div style={{ padding: "30px" }}>
      <h2>User Dashboard</h2>

      <button onClick={startFlow}>Start Flow</button>

      <div style={{ marginTop: "30px" }}>
        {messages.map((msg, index) => (
          <div
            key={index}
            style={{
              textAlign: msg.sender === "user" ? "left" : "right",
              margin: "10px 0"
            }}
          >
            <span
              style={{
                display: "inline-block",
                padding: "10px 15px",
                borderRadius: "10px",
                background:
                  msg.sender === "user" ? "#e0e0e0" : "#4CAF50",
                color: msg.sender === "user" ? "black" : "white"
              }}
            >
              {msg.text}
            </span>
          </div>
        ))}
      </div>

      {currentQuestion && currentQuestion.options && (
        <div style={{ marginTop: "20px" }}>
          {currentQuestion.options.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAnswer(option)}
              style={{ marginRight: "10px" }}
            >
              {option}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default UserDashboard;