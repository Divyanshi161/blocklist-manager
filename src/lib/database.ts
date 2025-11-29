export type BlockedStudent = {
  id: string;
  student_name: string;
  student_id: string;
  reason: string;
  blocked_date: string;
  blocked_by: string;
  notes: string;
};

const STORAGE_KEY = "blocked_students";
const isBrowser = typeof window !== "undefined";

export function getBlockedStudents(): BlockedStudent[] {
  if (!isBrowser) return [];
  const data = localStorage.getItem(STORAGE_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveBlockedStudents(students: BlockedStudent[]) {
  if (!isBrowser) return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(students));
}

export function addBlockedStudent(student: BlockedStudent) {
  if (!isBrowser) return;
  const students = getBlockedStudents();
  students.push(student);
  saveBlockedStudents(students);
}

export function updateBlockedStudent(
  id: string,
  updatedData: Partial<BlockedStudent>
) {
  if (!isBrowser) return;
  const students = getBlockedStudents();
  const index = students.findIndex((s) => s.id === id);

  if (index !== -1) {
    students[index] = { ...students[index], ...updatedData };
  }

  saveBlockedStudents(students);
}

export function deleteBlockedStudent(id: string) {
  if (!isBrowser) return;
  const updated = getBlockedStudents().filter((s) => s.id !== id);
  saveBlockedStudents(updated);
}
