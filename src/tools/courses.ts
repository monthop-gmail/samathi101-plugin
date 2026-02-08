import type { Course } from "../types.js";

const MOCK_COURSES: Course[] = [
  {
    id: "c001",
    name: "หลักสูตรครูสมาธิ รุ่นที่ 50",
    level: "advanced",
    duration: "6 เดือน",
    description: "หลักสูตรผลิตครูสมาธิ เรียนรู้การปฏิบัติสมาธิและการสอน",
  },
  {
    id: "c002",
    name: "หลักสูตรพัฒนาจิตเพื่อชีวิตที่ดี",
    level: "beginner",
    duration: "3 วัน",
    description: "หลักสูตรเบื้องต้นสำหรับผู้เริ่มฝึกสมาธิ เหมาะสำหรับทุกคน",
  },
  {
    id: "c003",
    name: "หลักสูตรสมาธิเพื่อปัญญา",
    level: "intermediate",
    duration: "7 วัน",
    description: "หลักสูตรฝึกสมาธิขั้นกลาง เน้นการพัฒนาปัญญาและสติ",
  },
  {
    id: "c004",
    name: "หลักสูตรออนไลน์ สมาธิเบื้องต้น",
    level: "beginner",
    duration: "5 ชั่วโมง",
    description: "เรียนรู้พื้นฐานการฝึกสมาธิผ่านระบบออนไลน์",
  },
  {
    id: "c005",
    name: "หลักสูตรปฏิบัติธรรมขั้นสูง",
    level: "advanced",
    duration: "14 วัน",
    description: "ปฏิบัติธรรมเข้มข้น สำหรับผู้ที่มีพื้นฐานสมาธิดีแล้ว",
  },
];

export function listCourses(level?: string): Course[] {
  if (level) {
    return MOCK_COURSES.filter((c) => c.level === level);
  }
  return MOCK_COURSES;
}
