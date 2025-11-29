// app/blocklist/page.tsx
"use client";
import { useState, useEffect } from "react";

import type { BlockedStudent } from "../lib/database";
import { getBlockedStudents } from "../lib/database";
import { addBlockedStudent } from "../lib/database";
import { updateBlockedStudent } from "../lib/database";
import { deleteBlockedStudent } from "../lib/database";
import { Plus, Pencil, Trash2, X, AlertCircle, ShieldAlert, ShieldCheck } from "lucide-react";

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
    <div className="min-h-screen bg-gray-50/50">
  {/* Top Navigation / Branding Area */}
  <div className="bg-white border-b border-slate-200 sticky top-0 z-10">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="bg-red-50 p-2 rounded-lg">
          <ShieldAlert className="w-6 h-6 text-red-600" />
        </div>
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">
          BlockList Manager
        </h1>
      </div>
      <div className="flex items-center gap-4 text-sm text-slate-500">
        <span className="px-3 py-1 bg-slate-100 rounded-full font-medium">
          Admin View
        </span>
      </div>
    </div>
  </div>

  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
    {/* Header & Actions Row */}
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Blocked Students</h2>
        <p className="text-slate-500 mt-1">
          Manage access restrictions and disciplinary records.
        </p>
      </div>
      
      <div className="flex items-center gap-3">
        <div className="bg-white px-4 py-2 rounded-lg border shadow-sm text-slate-600 text-sm font-medium">
          Total Blocked: <span className="text-slate-900 font-bold ml-1">{students.length}</span>
        </div>
        <button
          onClick={() => {
            resetForm();
            setIsModalOpen(true);
          }}
          className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 shadow-lg shadow-slate-900/20 transition-all hover:-translate-y-0.5"
        >
          <Plus className="w-4 h-4" />
          Add Record
        </button>
      </div>
    </div>

    {/* Main Content Area */}
    {students.length === 0 ? (
      <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-16 text-center">
        <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
          <ShieldCheck className="w-8 h-8 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900">No blocked students</h3>
        <p className="text-slate-500 max-w-sm mx-auto mt-2">
          There are currently no students in the blocklist. Use the "Add Record" button to create a new entry.
        </p>
      </div>
    ) : (
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="px-6 py-4 font-semibold text-slate-700 uppercase tracking-wider text-xs">Student Details</th>
                <th className="px-6 py-4 font-semibold text-slate-700 uppercase tracking-wider text-xs">Reason</th>
                <th className="px-6 py-4 font-semibold text-slate-700 uppercase tracking-wider text-xs">Admin Info</th>
                <th className="px-6 py-4 font-semibold text-slate-700 uppercase tracking-wider text-xs text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {students.map((student) => (
                <tr key={student.id} className="hover:bg-slate-50/80 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs shrink-0">
                        {student.student_name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-900">{student.student_name}</div>
                        <div className="text-slate-500 text-xs font-mono mt-0.5">ID: {student.student_id}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-red-50 text-red-700 border border-red-100">
                      {student.reason}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-slate-900 font-medium">{student.blocked_by}</div>
                    <div className="text-slate-500 text-xs">{formatDate(student.blocked_date)}</div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => handleEdit(student)}
                        className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Edit Record"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(student.id)}
                        className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Remove Block"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    )}

    {/* Enhanced Modal */}
    {isModalOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        <div 
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
          onClick={() => setIsModalOpen(false)}
        />
        
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden transform transition-all">
          <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
            <h2 className="text-xl font-bold text-slate-800">
              {editingStudent ? "Edit Block Record" : "New Block Entry"}
            </h2>
            <button 
              onClick={() => setIsModalOpen(false)}
              className="p-2 rounded-full hover:bg-slate-200/50 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-5">
            {formError && (
              <div className="bg-red-50 text-red-700 p-3 rounded-lg text-sm flex items-start gap-2 border border-red-100">
                <AlertCircle className="w-5 h-5 shrink-0" /> 
                <p>{formError}</p>
              </div>
            )}

            <div className="grid grid-cols-2 gap-5">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Student Name</label>
                <input
                  required
                  type="text"
                  placeholder="John Doe"
                  value={formData.student_name}
                  onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">Student ID</label>
                <input
                  required
                  type="text"
                  placeholder="ST-2023-001"
                  value={formData.student_id}
                  onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all font-mono text-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Blocking Reason</label>
              <input
                required
                type="text"
                placeholder="e.g. Violation of Code of Conduct"
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Blocked By (Staff)</label>
              <input
                required
                type="text"
                value={formData.blocked_by}
                onChange={(e) => setFormData({ ...formData, blocked_by: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Additional Notes <span className="text-slate-400 font-normal">(Optional)</span></label>
              <textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none transition-all min-h-[100px] resize-none"
              />
            </div>

            <div className="pt-2 flex gap-3">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="flex-1 px-4 py-2.5 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 font-medium transition-colors"
              >
                Cancel
              </button>
              <button className="flex-[2] bg-slate-900 text-white px-4 py-2.5 rounded-lg hover:bg-slate-800 font-medium shadow-lg shadow-slate-900/10 transition-all">
                {editingStudent ? "Update Record" : "Add to Blocklist"}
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