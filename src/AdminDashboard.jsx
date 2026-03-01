import { useState } from "react";

function AdminDashboard({ token, onLogout }) {

  const [activeTab, setActiveTab] = useState("modules");

  return (
    <div style={{ display: "flex", height: "100vh" }}>

      {/* Sidebar */}
      <div style={{
        width: "220px",
        background: "#1e1e2f",
        color: "white",
        padding: "20px"
      }}>
        <h3>Admin Panel</h3>

        <div style={{ marginTop: "20px" }}>
          <button onClick={() => setActiveTab("modules")}>Modules</button>
        </div>

        <div>
          <button onClick={() => setActiveTab("datasources")}>Data Sources</button>
        </div>

        <div>
          <button onClick={() => setActiveTab("questions")}>Questions</button>
        </div>

        <div>
          <button onClick={() => setActiveTab("flows")}>Flows</button>
        </div>

        <div style={{ marginTop: "40px" }}>
          <button onClick={onLogout}>Logout</button>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, padding: "30px" }}>
        {activeTab === "modules" && <h2>Manage Modules</h2>}
        {activeTab === "datasources" && <h2>Manage Data Sources</h2>}
        {activeTab === "questions" && <h2>Manage Questions</h2>}
        {activeTab === "flows" && <h2>Manage Flows</h2>}
      </div>

    </div>
  );
}

export default AdminDashboard;