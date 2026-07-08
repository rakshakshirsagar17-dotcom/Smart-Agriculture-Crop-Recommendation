const Profile = () => {

  const email = localStorage.getItem("userEmail") || "No Email Found";

  const handleLogout = () => {
    localStorage.removeItem("userEmail");
    window.location.href = "/"; // login page
  };

  return (
    <div style={{ padding: "20px" }}>
      <h2>👤 Profile Page</h2>

      <div style={{
        marginTop: "20px",
        padding: "20px",
        borderRadius: "10px",
        background: "#f5f5f5",
        width: "300px"
      }}>
        <p><b>Name:</b> Kalyani</p>
        <p><b>Email:</b> {email}</p>

        {/*  Logout button */}
        <button 
          onClick={handleLogout}
          style={{
            marginTop: "15px",
            padding: "10px",
            background: "red",
            color: "white",
            border: "none",
            borderRadius: "5px"
          }}
        >
          Logout
        </button>

      </div>
    </div>
  );
};

export default Profile;