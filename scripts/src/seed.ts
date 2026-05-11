import { db } from "@workspace/db";
import {
  subscriptionPlansTable,
  tenantsTable,
  usersTable,
  classesTable,
  studentsTable,
  teachersTable,
  attendanceTable,
  examsTable,
  examMarksTable,
  feesTable,
  announcementsTable,
  activityLogTable,
} from "@workspace/db";
import crypto from "crypto";

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password + "edusphere_salt").digest("hex");
}

async function seed() {
  console.log("Seeding database...");

  // Plans
  const [starter, professional, enterprise] = await db
    .insert(subscriptionPlansTable)
    .values([
      {
        name: "Starter",
        price: 99,
        billingCycle: "monthly",
        maxStudents: 200,
        maxTeachers: 20,
        maxStorage: 5,
        features: ["Student Management", "Attendance", "Basic Reports"],
        isActive: true,
      },
      {
        name: "Professional",
        price: 299,
        billingCycle: "monthly",
        maxStudents: 1000,
        maxTeachers: 100,
        maxStorage: 50,
        features: ["All Starter Features", "Exam Management", "Fee Management", "Custom Branding", "API Access"],
        isActive: true,
      },
      {
        name: "Enterprise",
        price: 799,
        billingCycle: "monthly",
        maxStudents: 10000,
        maxTeachers: 500,
        maxStorage: 200,
        features: ["All Professional Features", "Multi-campus", "Advanced Analytics", "Dedicated Support", "SLA"],
        isActive: true,
      },
    ])
    .returning();

  console.log("Created plans:", starter.name, professional.name, enterprise.name);

  // Tenants
  const [springfield, riverside] = await db
    .insert(tenantsTable)
    .values([
      {
        name: "Springfield Academy",
        slug: "springfield",
        domain: "springfield.edu",
        status: "active",
        planId: professional.id,
        adminEmail: "admin@springfield.edu",
        adminName: "Dr. Sarah Mitchell",
        address: "123 Education Blvd, Springfield, IL 62701",
        phone: "+1 (217) 555-0100",
        totalStudents: 450,
        totalTeachers: 38,
      },
      {
        name: "Riverside High School",
        slug: "riverside",
        domain: "riverside.edu",
        status: "active",
        planId: starter.id,
        adminEmail: "admin@riverside.edu",
        adminName: "Mr. James Chen",
        address: "456 River Road, Riverside, CA 92501",
        phone: "+1 (951) 555-0200",
        totalStudents: 180,
        totalTeachers: 15,
      },
    ])
    .returning();

  console.log("Created tenants:", springfield.name, riverside.name);

  // Super Admin
  await db.insert(usersTable).values({
    email: "admin@edusphere.com",
    password: hashPassword("admin123"),
    name: "EduSphere Admin",
    role: "super_admin",
    tenantId: null,
    status: "active",
  });

  // Springfield Admin
  await db.insert(usersTable).values({
    email: "admin@springfield.edu",
    password: hashPassword("admin123"),
    name: "Dr. Sarah Mitchell",
    role: "school_admin",
    tenantId: springfield.id,
    status: "active",
  });

  // Riverside Admin
  await db.insert(usersTable).values({
    email: "admin@riverside.edu",
    password: hashPassword("admin123"),
    name: "Mr. James Chen",
    role: "school_admin",
    tenantId: riverside.id,
    status: "active",
  });

  // Springfield Teachers
  const [t1, t2, t3, t4, t5] = await db
    .insert(teachersTable)
    .values([
      {
        name: "Prof. Robert Williams",
        email: "r.williams@springfield.edu",
        employeeId: "EMP001",
        phone: "+1 (217) 555-0101",
        subjects: ["Mathematics", "Physics"],
        qualification: "M.Sc. Mathematics",
        experience: 12,
        salary: 65000,
        status: "active",
        joinDate: "2012-08-15",
        tenantId: springfield.id,
      },
      {
        name: "Ms. Emily Johnson",
        email: "e.johnson@springfield.edu",
        employeeId: "EMP002",
        phone: "+1 (217) 555-0102",
        subjects: ["English", "Literature"],
        qualification: "M.A. English Literature",
        experience: 8,
        salary: 58000,
        status: "active",
        joinDate: "2016-08-20",
        tenantId: springfield.id,
      },
      {
        name: "Dr. Michael Brown",
        email: "m.brown@springfield.edu",
        employeeId: "EMP003",
        phone: "+1 (217) 555-0103",
        subjects: ["Chemistry", "Biology"],
        qualification: "Ph.D. Chemistry",
        experience: 15,
        salary: 72000,
        status: "active",
        joinDate: "2009-08-10",
        tenantId: springfield.id,
      },
      {
        name: "Mrs. Patricia Davis",
        email: "p.davis@springfield.edu",
        employeeId: "EMP004",
        phone: "+1 (217) 555-0104",
        subjects: ["History", "Social Studies"],
        qualification: "M.A. History",
        experience: 10,
        salary: 62000,
        status: "active",
        joinDate: "2014-08-18",
        tenantId: springfield.id,
      },
      {
        name: "Mr. David Wilson",
        email: "d.wilson@springfield.edu",
        employeeId: "EMP005",
        phone: "+1 (217) 555-0105",
        subjects: ["Computer Science", "Mathematics"],
        qualification: "B.E. Computer Science",
        experience: 6,
        salary: 55000,
        status: "active",
        joinDate: "2018-08-22",
        tenantId: springfield.id,
      },
    ])
    .returning();

  // Add teacher users
  await db.insert(usersTable).values([
    {
      email: "r.williams@springfield.edu",
      password: hashPassword("teacher123"),
      name: "Prof. Robert Williams",
      role: "teacher",
      tenantId: springfield.id,
      status: "active",
    },
    {
      email: "e.johnson@springfield.edu",
      password: hashPassword("teacher123"),
      name: "Ms. Emily Johnson",
      role: "teacher",
      tenantId: springfield.id,
      status: "active",
    },
  ]);

  // Classes
  const [c10a, c10b, c11a, c11b, c12a] = await db
    .insert(classesTable)
    .values([
      { name: "Grade 10", section: "A", academicYear: "2025-2026", teacherId: t1.id, room: "101", tenantId: springfield.id },
      { name: "Grade 10", section: "B", academicYear: "2025-2026", teacherId: t2.id, room: "102", tenantId: springfield.id },
      { name: "Grade 11", section: "A", academicYear: "2025-2026", teacherId: t3.id, room: "201", tenantId: springfield.id },
      { name: "Grade 11", section: "B", academicYear: "2025-2026", teacherId: t4.id, room: "202", tenantId: springfield.id },
      { name: "Grade 12", section: "A", academicYear: "2025-2026", teacherId: t5.id, room: "301", tenantId: springfield.id },
    ])
    .returning();

  // Students
  const studentData = [
    // Grade 10A
    { name: "Alice Thompson", email: "alice.t@springfield.edu", rollNumber: "S001", classId: c10a.id, parentName: "John Thompson", parentEmail: "john.t@email.com", parentPhone: "+1 (217) 555-1001", dateOfBirth: "2009-03-15", gender: "female", bloodGroup: "O+", admissionDate: "2024-08-01", status: "active" },
    { name: "Bob Martinez", email: "bob.m@springfield.edu", rollNumber: "S002", classId: c10a.id, parentName: "Maria Martinez", parentEmail: "maria.m@email.com", parentPhone: "+1 (217) 555-1002", dateOfBirth: "2009-05-22", gender: "male", bloodGroup: "A+", admissionDate: "2024-08-01", status: "active" },
    { name: "Carol White", email: "carol.w@springfield.edu", rollNumber: "S003", classId: c10a.id, parentName: "Steve White", parentEmail: "steve.w@email.com", parentPhone: "+1 (217) 555-1003", dateOfBirth: "2009-07-10", gender: "female", bloodGroup: "B+", admissionDate: "2024-08-01", status: "active" },
    { name: "Daniel Lee", email: "daniel.l@springfield.edu", rollNumber: "S004", classId: c10a.id, parentName: "Amy Lee", parentEmail: "amy.l@email.com", parentPhone: "+1 (217) 555-1004", dateOfBirth: "2009-01-28", gender: "male", bloodGroup: "AB+", admissionDate: "2024-08-01", status: "active" },
    { name: "Emma Clark", email: "emma.c@springfield.edu", rollNumber: "S005", classId: c10a.id, parentName: "Tom Clark", parentEmail: "tom.c@email.com", parentPhone: "+1 (217) 555-1005", dateOfBirth: "2009-09-14", gender: "female", bloodGroup: "O-", admissionDate: "2024-08-01", status: "active" },
    // Grade 10B
    { name: "Frank Garcia", email: "frank.g@springfield.edu", rollNumber: "S006", classId: c10b.id, parentName: "Rosa Garcia", parentEmail: "rosa.g@email.com", parentPhone: "+1 (217) 555-1006", dateOfBirth: "2009-04-05", gender: "male", bloodGroup: "A-", admissionDate: "2024-08-01", status: "active" },
    { name: "Grace Kim", email: "grace.k@springfield.edu", rollNumber: "S007", classId: c10b.id, parentName: "Brian Kim", parentEmail: "brian.k@email.com", parentPhone: "+1 (217) 555-1007", dateOfBirth: "2009-08-19", gender: "female", bloodGroup: "B-", admissionDate: "2024-08-01", status: "active" },
    { name: "Henry Patel", email: "henry.p@springfield.edu", rollNumber: "S008", classId: c10b.id, parentName: "Priya Patel", parentEmail: "priya.p@email.com", parentPhone: "+1 (217) 555-1008", dateOfBirth: "2009-11-30", gender: "male", bloodGroup: "O+", admissionDate: "2024-08-01", status: "active" },
    // Grade 11A
    { name: "Isabella Johnson", email: "isabella.j@springfield.edu", rollNumber: "S009", classId: c11a.id, parentName: "Chris Johnson", parentEmail: "chris.j@email.com", parentPhone: "+1 (217) 555-1009", dateOfBirth: "2008-02-14", gender: "female", bloodGroup: "A+", admissionDate: "2023-08-01", status: "active" },
    { name: "James Wilson", email: "james.w@springfield.edu", rollNumber: "S010", classId: c11a.id, parentName: "Linda Wilson", parentEmail: "linda.w@email.com", parentPhone: "+1 (217) 555-1010", dateOfBirth: "2008-06-25", gender: "male", bloodGroup: "B+", admissionDate: "2023-08-01", status: "active" },
    { name: "Katherine Moore", email: "katherine.m@springfield.edu", rollNumber: "S011", classId: c11a.id, parentName: "Greg Moore", parentEmail: "greg.m@email.com", parentPhone: "+1 (217) 555-1011", dateOfBirth: "2008-10-08", gender: "female", bloodGroup: "O+", admissionDate: "2023-08-01", status: "active" },
    // Grade 11B
    { name: "Liam Anderson", email: "liam.a@springfield.edu", rollNumber: "S012", classId: c11b.id, parentName: "Karen Anderson", parentEmail: "karen.a@email.com", parentPhone: "+1 (217) 555-1012", dateOfBirth: "2008-03-20", gender: "male", bloodGroup: "AB-", admissionDate: "2023-08-01", status: "active" },
    { name: "Mia Taylor", email: "mia.t@springfield.edu", rollNumber: "S013", classId: c11b.id, parentName: "Paul Taylor", parentEmail: "paul.t@email.com", parentPhone: "+1 (217) 555-1013", dateOfBirth: "2008-07-16", gender: "female", bloodGroup: "O-", admissionDate: "2023-08-01", status: "active" },
    // Grade 12A
    { name: "Noah Brown", email: "noah.b@springfield.edu", rollNumber: "S014", classId: c12a.id, parentName: "Rachel Brown", parentEmail: "rachel.b@email.com", parentPhone: "+1 (217) 555-1014", dateOfBirth: "2007-04-12", gender: "male", bloodGroup: "A+", admissionDate: "2022-08-01", status: "active" },
    { name: "Olivia Davis", email: "olivia.d@springfield.edu", rollNumber: "S015", classId: c12a.id, parentName: "Mark Davis", parentEmail: "mark.d@email.com", parentPhone: "+1 (217) 555-1015", dateOfBirth: "2007-09-28", gender: "female", bloodGroup: "B+", admissionDate: "2022-08-01", status: "active" },
  ];

  const students = await db
    .insert(studentsTable)
    .values(studentData.map(s => ({ ...s, tenantId: springfield.id })))
    .returning();

  // Add student/parent users
  await db.insert(usersTable).values([
    {
      email: "alice.t@springfield.edu",
      password: hashPassword("student123"),
      name: "Alice Thompson",
      role: "student",
      tenantId: springfield.id,
      status: "active",
    },
    {
      email: "john.t@email.com",
      password: hashPassword("parent123"),
      name: "John Thompson",
      role: "parent",
      tenantId: springfield.id,
      status: "active",
    },
  ]);

  console.log(`Created ${students.length} students`);

  // Attendance records - last 30 days
  const today = new Date();
  const attendanceDates: string[] = [];
  for (let i = 30; i >= 1; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const dayOfWeek = d.getDay();
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      attendanceDates.push(d.toISOString().split("T")[0]);
    }
  }

  const attendanceRecords = [];
  const statuses = ["present", "present", "present", "present", "absent", "late"] as const;
  for (const date of attendanceDates) {
    for (const student of students) {
      const statusIndex = Math.floor(Math.random() * statuses.length);
      attendanceRecords.push({
        studentId: student.id,
        classId: student.classId,
        date,
        status: statuses[statusIndex],
        tenantId: springfield.id,
      });
    }
  }

  await db.insert(attendanceTable).values(attendanceRecords);
  console.log(`Created ${attendanceRecords.length} attendance records`);

  // Exams
  const exams = await db
    .insert(examsTable)
    .values([
      {
        name: "Mid-Term Mathematics",
        subject: "Mathematics",
        classId: c10a.id,
        date: "2025-04-15",
        startTime: "09:00",
        endTime: "11:00",
        totalMarks: 100,
        passingMarks: 40,
        status: "completed",
        tenantId: springfield.id,
      },
      {
        name: "Mid-Term English",
        subject: "English",
        classId: c10a.id,
        date: "2025-04-17",
        startTime: "09:00",
        endTime: "11:00",
        totalMarks: 100,
        passingMarks: 40,
        status: "completed",
        tenantId: springfield.id,
      },
      {
        name: "Mid-Term Chemistry",
        subject: "Chemistry",
        classId: c11a.id,
        date: "2025-04-20",
        startTime: "10:00",
        endTime: "12:00",
        totalMarks: 100,
        passingMarks: 40,
        status: "completed",
        tenantId: springfield.id,
      },
      {
        name: "Final Examinations - Mathematics",
        subject: "Mathematics",
        classId: c10a.id,
        date: "2025-06-10",
        startTime: "09:00",
        endTime: "12:00",
        totalMarks: 200,
        passingMarks: 80,
        status: "scheduled",
        tenantId: springfield.id,
      },
      {
        name: "Final Examinations - Physics",
        subject: "Physics",
        classId: c11a.id,
        date: "2025-06-12",
        startTime: "09:00",
        endTime: "12:00",
        totalMarks: 200,
        passingMarks: 80,
        status: "scheduled",
        tenantId: springfield.id,
      },
    ])
    .returning();

  // Exam marks for completed exams
  const grade10aStudents = students.filter(s => s.classId === c10a.id);
  const marksData = [];
  for (const exam of exams.filter(e => e.status === "completed" && e.classId === c10a.id)) {
    for (const student of grade10aStudents) {
      const marks = Math.floor(Math.random() * 45) + 50; // 50-95
      const pct = (marks / exam.totalMarks) * 100;
      let grade = "F";
      if (pct >= 90) grade = "A+";
      else if (pct >= 80) grade = "A";
      else if (pct >= 70) grade = "B+";
      else if (pct >= 60) grade = "B";
      else if (pct >= 50) grade = "C";
      else if (pct >= 40) grade = "D";

      marksData.push({
        examId: exam.id,
        studentId: student.id,
        marksObtained: marks,
        grade,
        tenantId: springfield.id,
      });
    }
  }
  await db.insert(examMarksTable).values(marksData);
  console.log(`Created ${marksData.length} exam marks`);

  // Fees
  const feeTypes = ["Tuition", "Lab", "Sports", "Transport", "Library"];
  const feeData = [];
  const currentYear = "2025-2026";
  for (const student of students) {
    for (const term of ["Term 1", "Term 2"]) {
      for (const feeType of feeTypes.slice(0, 2)) {
        const amount = feeType === "Tuition" ? 1500 : 200;
        const isPaid = Math.random() > 0.35;
        const isOverdue = !isPaid && Math.random() > 0.6;
        feeData.push({
          studentId: student.id,
          amount,
          paidAmount: isPaid ? amount : 0,
          dueDate: term === "Term 1" ? "2025-01-31" : "2025-04-30",
          paidDate: isPaid ? `2025-0${Math.floor(Math.random() * 4) + 1}-${Math.floor(Math.random() * 28) + 1}` : null,
          status: isPaid ? "paid" : isOverdue ? "overdue" : "pending",
          feeType,
          academicYear: currentYear,
          term,
          paymentMethod: isPaid ? (Math.random() > 0.5 ? "online" : "cash") : null,
          tenantId: springfield.id,
        });
      }
    }
  }
  await db.insert(feesTable).values(feeData as any);
  console.log(`Created ${feeData.length} fee records`);

  // Announcements
  await db.insert(announcementsTable).values([
    {
      title: "Annual Sports Day - May 20, 2025",
      content: "We are pleased to announce our Annual Sports Day will be held on May 20, 2025. All students are encouraged to participate in various events. Registration opens tomorrow.",
      audience: "all",
      authorName: "Dr. Sarah Mitchell",
      isPinned: true,
      tenantId: springfield.id,
    },
    {
      title: "Parent-Teacher Conference Schedule",
      content: "The Parent-Teacher Conference is scheduled for May 25-26, 2025. Please book your slot through the portal. Meeting duration is 15 minutes per family.",
      audience: "parents",
      authorName: "Dr. Sarah Mitchell",
      isPinned: false,
      tenantId: springfield.id,
    },
    {
      title: "Final Exam Schedule Released",
      content: "The final examination schedule for June 2025 has been published. Students are advised to review the timetable carefully and plan their preparation accordingly.",
      audience: "students",
      authorName: "Examination Committee",
      isPinned: true,
      tenantId: springfield.id,
    },
    {
      title: "Library Hours Extended",
      content: "During the examination period (June 1-20), the library will be open from 7:00 AM to 9:00 PM on weekdays and 8:00 AM to 6:00 PM on weekends.",
      audience: "all",
      authorName: "Library Department",
      isPinned: false,
      tenantId: springfield.id,
    },
    {
      title: "Summer Holiday Notice",
      content: "School will be closed from July 1 to August 15 for summer holidays. The new academic year 2025-2026 will commence on August 18, 2025.",
      audience: "all",
      authorName: "Administration",
      isPinned: false,
      tenantId: springfield.id,
    },
  ]);

  // Activity log
  await db.insert(activityLogTable).values([
    { type: "student_enrolled", description: "New student Emma Clark enrolled in Grade 10A", actor: "Dr. Sarah Mitchell", tenantId: springfield.id },
    { type: "fee_paid", description: "Tuition fee paid by Alice Thompson - $1,500", actor: "John Thompson", tenantId: springfield.id },
    { type: "exam_scheduled", description: "Final Mathematics exam scheduled for June 10", actor: "Dr. Sarah Mitchell", tenantId: springfield.id },
    { type: "attendance_marked", description: "Attendance marked for Grade 10A - 95% present", actor: "Prof. Robert Williams", tenantId: springfield.id },
    { type: "announcement_created", description: "New announcement: Annual Sports Day", actor: "Dr. Sarah Mitchell", tenantId: springfield.id },
    { type: "teacher_added", description: "New teacher Mr. David Wilson joined the faculty", actor: "Dr. Sarah Mitchell", tenantId: springfield.id },
    { type: "fee_overdue", description: "Fee payment overdue for 3 students in Grade 11B", actor: "System", tenantId: springfield.id },
    { type: "exam_completed", description: "Mid-Term Mathematics results published", actor: "Prof. Robert Williams", tenantId: springfield.id },
  ]);

  console.log("Seeding complete!");
}

seed()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  });
