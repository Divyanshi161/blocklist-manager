// app/blocklist/page.tsx
"use client";
import { useState, useEffect } from "react";

import type { BlockedStudent } from "../lib/database";
import { getBlockedStudents } from "../lib/database";
import { addBlockedStudent } from "../lib/database";
import { updateBlockedStudent } from "../lib/database";
import { deleteBlockedStudent } from "../lib/database";
import { Plus, Pencil, Trash2, X, AlertCircle } from "lucide-react";

export default function BlocklistManager() {
  const [students, setStudents] = useState<BlockedStudent[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<BlockedStudent | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    student_name: "",
    student_id: "",
    reason: "",
    blocked_by: "",
    notes: "",
  });

  // Load from LocalStorage
  useEffect(() => {
    setStudents(getBlockedStudents());
  }, []);

  const refreshData = () => {
    setStudents(getBlockedStudents());
  };

  // Handle Add / Edit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    try {
      if (editingStudent) {
        updateBlockedStudent(editingStudent.id, {
          ...formData,
        });
      } else {
        const newStudent: BlockedStudent = {
          id: crypto.randomUUID(),
          blocked_date: new Date().toISOString(),
          ...formData,
        };

        addBlockedStudent(newStudent);
      }

      setIsModalOpen(false);
      resetForm();
      refreshData();
    } catch (err) {
      setFormError("Failed to save student");
    }
  };

  const handleEdit = (student: BlockedStudent) => {
    setEditingStudent(student);
    setFormData({
      student_name: student.student_name,
      student_id: student.student_id,
      reason: student.reason,
      blocked_by: student.blocked_by,
      notes: student.notes,
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (!confirm("Are you sure you want to remove this student?")) return;

    deleteBlockedStudent(id);
    refreshData();
  };

  const resetForm = () => {
    setFormData({
      student_name: "",
      student_id: "",
      reason: "",
      blocked_by: "",
      notes: "",
    });
    setEditingStudent(null);
    setFormError(null);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Blocked Students Manager</h1>
          <p className="text-slate-600">Manage blocked students (LocalStorage).</p>
        </div>

        {/* Add Button */}
        <div className="mb-6">
          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-lg flex items-center gap-2 shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5" />
            Add Blocked Student
          </button>
        </div>

        {/* Empty State */}
        {students.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-12 text-center">
            <h3 className="text-lg font-semibold mb-2">No blocked students</h3>
            <p className="text-slate-600">Click "Add Blocked Student" to add one.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left">Student</th>
                  <th className="px-6 py-4 text-left">ID</th>
                  <th className="px-6 py-4 text-left">Reason</th>
                  <th className="px-6 py-4 text-left">Blocked By</th>
                  <th className="px-6 py-4 text-left">Date</th>
                  <th className="px-6 py-4 text-left">Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student.id} className="border-b">
                    <td className="px-6 py-4">{student.student_name}</td>
                    <td className="px-6 py-4">{student.student_id}</td>
                    <td className="px-6 py-4">{student.reason}</td>
                    <td className="px-6 py-4">{student.blocked_by}</td>
                    <td className="px-6 py-4">{formatDate(student.blocked_date)}</td>
                    <td className="px-6 py-4 flex gap-2">
                      <button
                        onClick={() => handleEdit(student)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDelete(student.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl w-full max-w-xl">
              <div className="flex justify-between p-6 border-b">
                <h2 className="text-2xl font-bold">
                  {editingStudent ? "Edit Blocked Student" : "Add Blocked Student"}
                </h2>
                <button onClick={() => setIsModalOpen(false)}>
                  <X className="w-6 h-6 text-slate-500" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-6">
                {/* Errors */}
                {formError && (
                  <div className="text-red-600 bg-red-50 p-3 rounded-lg flex gap-2">
                    <AlertCircle /> {formError}
                  </div>
                )}

                {/* Form fields */}
                {["student_name", "student_id", "reason", "blocked_by"].map((field) => (
                  <div key={field}>
                    <label className="text-sm font-semibold">
                      {field.replace("_", " ").toUpperCase()} *
                    </label>
                    <input
                      required
                      type="text"
                      value={(formData as any)[field]}
                      onChange={(e) =>
                        setFormData({ ...formData, [field]: e.target.value })
                      }
                      className="w-full p-3 border rounded-lg"
                    />
                  </div>
                ))}

                <div>
                  <label className="text-sm font-semibold">Notes</label>
                  <textarea
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    className="w-full p-3 border rounded-lg h-24"
                  />
                </div>

                <div className="flex gap-3">
                  <button className="flex-1 bg-slate-900 text-white p-3 rounded-lg">
                    {editingStudent ? "Update" : "Add Student"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="p-3 border rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}