import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "" });
  const [records, setRecords] = useState([]);
  const [editingIndex, setEditingIndex] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  // Handle form input
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError(""); // clear error while typing
  };

  // Handle form submit (save/update)
  const handleSubmit = (e) => {
    e.preventDefault();

    // Check for duplicate only when adding new
    if (editingIndex === null) {
      const duplicate = records.some(
        (rec) =>
          rec.name.toLowerCase() === form.name.toLowerCase() ||
          rec.email.toLowerCase() === form.email.toLowerCase() ||
          rec.phone === form.phone
      );
      if (duplicate) {
        setError("Error: This Name, Email or Phone is already saved!");
        return;
      }
    }

    if (editingIndex !== null) {
      // update existing record
      const updated = [...records];
      updated[editingIndex] = { ...form, id: updated[editingIndex].id }; // keep same id
      setRecords(updated);
      setEditingIndex(null);
    } else {
      // add new record with unique id
      setRecords([...records, { ...form, id: Date.now() }]);
    }

    setForm({ name: "", email: "", phone: "", address: "" });
  };

  // Handle edit
  const handleEdit = (index) => {
    setForm(records[index]);
    setEditingIndex(index);
  };

  // Handle delete
  const handleDelete = (id) => {
    setDeleteId(id);
    setProgress(0);
    setShowConfirm(true);
  };

  // Cancel delete
  const cancelDelete = () => {
    setShowConfirm(false);
    setProgress(0);
    setDeleteId(null);
  };

  // Progress bar effect
  useEffect(() => {
    let timer;
    if (showConfirm) {
      timer = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(timer);

            // delete by id
            setRecords((prevRecords) =>
              prevRecords.filter((rec) => rec.id !== deleteId)
            );

            // close popup + reset
            setShowConfirm(false);
            setDeleteId(null);
            return 0; // reset progress
          }
          return prev + 10; // faster delete (10% per step)
        });
      }, 200); // 2 sec total
    }
    return () => clearInterval(timer);
  }, [showConfirm, deleteId]);

  return (
    <>
      <header className="header">
        <h1>Enquiry Form Demo</h1>
      </header>

      <div className="parent">
        {/* Form */}
        <div className="div1">
          <form className="form" onSubmit={handleSubmit}>
            <div>
              <label className="lable">NAME</label>
              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter your name"
                className="input"
                required
              />
            </div>
            <div>
              <label className="lable">EMAIL</label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="abc@example.com"
                className="input"
                required
              />
            </div>
            <div>
              <label className="lable">PHONE</label>
              <input
                type="number"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter your contact no"
                className="input"
                required
              />
            </div>
            <div>
              <label className="lable">ADDRESS</label>
              <input
                type="text"
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter your address"
                className="input"
                required
              />
            </div>
            <div>
              <input
                type="submit"
                value={editingIndex !== null ? "Update" : "Submit"}
                className="btn btn-submit"
              />
            </div>
            {error && <p className="error">{error}</p>}
          </form>
        </div>

        {/* Records */}
        <div className="div2">
          <table className="rec">
            <thead>
              <tr>
                <th>Sr No.</th>
                <th>NAME</th>
                <th>EMAIL</th>
                <th>PHONE</th>
                <th>ADDRESS</th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr>
                  <td colSpan="6">No Data Found</td>
                </tr>
              ) : (
                records.map((rec, i) => (
                  <tr key={rec.id}>
                    <td>{i + 1}</td>
                    <td>{rec.name}</td>
                    <td>{rec.email}</td>
                    <td>{rec.phone}</td>
                    <td>{rec.address}</td>
                    <td>
                      <button className="btn btn-update" onClick={() => handleEdit(i)}>Update</button>{" "}
                      <button className="btn btn-delete" onClick={() => handleDelete(rec.id)}>Delete</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirmation popup */}
      {showConfirm && (
        <div className="popup">
          <div className="popup-content">
            <p>Deleting record... Please wait</p>
            <div className="progress-bar">
              <div className="progress" style={{ width: `${progress}%` }}></div>
            </div>
            <button className="btn btn-delete" onClick={cancelDelete}>Cancel</button>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
