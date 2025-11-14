import { useState, useEffect } from "react";
import {
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  doc,
  deleteDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";

export default function TodoList() {
  const [todos, setTodos] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");

  // READ DATA
  useEffect(() => {
    setLoading(true);
    const q = query(collection(db, "todos"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      let todosArr = [];
      querySnapshot.forEach((doc) => {
        todosArr.push({ ...doc.data(), id: doc.id });
      });
      setTodos(todosArr);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  // CREATE DATA
  const handleAddTodo = async () => {
    if (input.trim() === "") return;
    try {
      await addDoc(collection(db, "todos"), {
        text: input,
        completed: false,
        createdAt: serverTimestamp(),
      });
      setInput("");
    } catch (error) {
      console.error("Error adding document: ", error);
    }
  };

  // UPDATE DATA
  const handleToggleComplete = async (todo) => {
    try {
      const todoRef = doc(db, "todos", todo.id);
      await updateDoc(todoRef, {
        completed: !todo.completed,
      });
    } catch (error) {
      console.error("Error updating document: ", error);
    }
  };

  // UPDATE DATA
  const handleSaveEdit = async (id) => {
    if (editText.trim() === "") return;
    try {
      const todoRef = doc(db, "todos", id);
      await updateDoc(todoRef, {
        text: editText,
      });
      setEditingId(null);
      setEditText("");
    } catch (error) {
      console.error("Error updating document: ", error);
    }
  };

  // DELETE DATA
  const handleDeleteTodo = async (id) => {
    try {
      await deleteDoc(doc(db, "todos", id));
    } catch (error) {
      console.error("Error deleting document: ", error);
    }
  };

  const handleStartEdit = (todo) => {
    setEditingId(todo.id);
    setEditText(todo.text);
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const completedCount = todos.filter((todo) => todo.completed).length;

  return (
    <div className="bg-slate-200 min-h-screen flex items-center justify-center font-sans p-4">
      <div className="bg-white rounded-xl shadow-2xl p-6 md:p-8 w-full max-w-4xl">
        <div className="mb-6">
          <h1 className="text-4xl font-bold text-gray-800 text-center">
            Todo List (Firebase)
          </h1>
          <p className="text-gray-500 text-center mt-2">
            {todos.length} Dari {completedCount} Tugas Selesai
          </p>
        </div>

        <div className="flex mb-6">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleAddTodo()}
            className="flex-grow p-3 border-2 border-gray-300 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
            placeholder="Tambah tugas baru..."
          />
          <button
            onClick={handleAddTodo}
            className="bg-blue-500 text-white px-6 py-3 rounded-r-lg hover  :bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-opacity-50 transition-colors">
            Tambah
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full bg-white border border-gray-200 rounded-lg">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                  Status
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tugas
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-40">
                  Dibuat pada
                </th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-40">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {loading && (
                <tr>
                  <td colSpan="4" className="text-center p-4 text-gray-500">
                    Memuat data...
                  </td>
                </tr>
              )}
              {!loading &&
                todos.map((todo) => {
                  const isEditing = editingId === todo.id;

                  const formattedDate = todo.createdAt
                    ?.toDate()
                    .toLocaleDateString("id-ID", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    });

                  return (
                    <tr
                      key={todo.id}
                      className={isEditing ? "bg-yellow-50" : ""}>
                      <td className="px-4 py-3 text-center">
                        <input
                          type="checkbox"
                          checked={todo.completed}
                          onChange={() => handleToggleComplete(todo)}
                          className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            onKeyPress={(e) =>
                              e.key === "Enter" && handleSaveEdit(todo.id)
                            }
                            className="w-full p-2 border border-gray-300 rounded-md"
                            autoFocus
                          />
                        ) : (
                          <span
                            className={
                              todo.completed
                                ? "line-through text-gray-400"
                                : "text-gray-800"
                            }>
                            {todo.text}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-500">
                        {formattedDate || "..."}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center space-x-2">
                          {isEditing ? (
                            <>
                              <button
                                onClick={() => handleSaveEdit(todo.id)}
                                className="bg-green-500 text-white px-3 py-1 rounded-md hover:bg-green-600 text-sm transition">
                                Simpan
                              </button>
                              <button
                                onClick={handleCancelEdit}
                                className="bg-gray-500 text-white px-3 py-1 rounded-md hover:bg-gray-600 text-sm transition">
                                Batal
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                onClick={() => handleStartEdit(todo)}
                                className="bg-yellow-500 text-white px-3 py-1 rounded-md hover:bg-yellow-600 text-sm transition">
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteTodo(todo.id)}
                                className="bg-red-500 text-white px-3 py-1 rounded-md hover:bg-red-600 text-sm transition">
                                Hapus
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
