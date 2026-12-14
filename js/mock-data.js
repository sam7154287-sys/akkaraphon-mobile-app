/**
 * mock-data.js
 * ข้อมูลจำลองสำหรับระบบสมัครสมาชิกชมรม (Frontend Prototype)
 * หมายเหตุ: ข้อมูลทั้งหมดเก็บอยู่ใน Client Memory/LocalStorage เพื่อการสาธิตการทำงานของ UI เท่านั้น
 * ไม่มีการเชื่อมต่อกับฐานข้อมูลหรือ Backend จริง
 */

const MockDatabase = {
  // 1. รายชื่อชมรม
  clubs: [
    {
      id: "club-01",
      name: "ชมรมคอมพิวเตอร์และนวัตกรรม",
      category: "วิชาการและเทคโนโลยี",
      description: "ส่งเสริมการพัฒนาซอฟต์แวร์ เขียนโค้ด AI และนวัตกรรมดิจิทัล",
      memberCount: 42,
      maxCapacity: 60,
      icon: "💻"
    },
    {
      id: "club-02",
      name: "ชมรมดนตรีสากล",
      category: "ศิลปวัฒนธรรม",
      description: "ฝึกซ้อมดนตรีสากล ขับร้อง และจัดกิจกรรมแสดงดนตรีในสถานศึกษา",
      memberCount: 35,
      maxCapacity: 45,
      icon: "🎵"
    },
    {
      id: "club-03",
      name: "ชมรมกีฬาและนันทนาการ",
      category: "กีฬาและสุขภาพ",
      description: "ส่งเสริมการออกกำลังกาย บาสเกตบอล ฟุตบอล แบดมินตัน และอีสปอร์ต",
      memberCount: 50,
      maxCapacity: 70,
      icon: "⚽"
    },
    {
      id: "club-04",
      name: "ชมรมศิลปะและการแสดง",
      category: "ศิลปวัฒนธรรม",
      description: "เรียนรู้เทคนิคการวาดภาพ ถ่ายภาพ ละครเวที และการออกแบบสร้างสรรค์",
      memberCount: 28,
      maxCapacity: 40,
      icon: "🎨"
    },
    {
      id: "club-05",
      name: "ชมรมบำเพ็ญประโยชน์และอาสาพัฒนา",
      category: "บำเพ็ญประโยชน์",
      description: "จัดกิจกรรมค่ายอาสา พัฒนาชุมชน อนุรักษ์สิ่งแวดล้อม และจิตอาสา",
      memberCount: 30,
      maxCapacity: 50,
      icon: "🤝"
    }
  ],

  // 2. รายการใบสมัคร (FR-02, FR-03, FR-04, FR-05)
  applications: [
    {
      id: "APP-2569-001",
      fullName: "นายกิตติศักดิ์ พัฒนกิจ",
      studentId: "66010023",
      email: "kittisak.p@student.ac.th",
      phone: "081-234-5678",
      clubId: "club-01",
      clubName: "ชมรมคอมพิวเตอร์และนวัตกรรม",
      status: "pending", // pending | approved | rejected
      statusText: "รอตรวจสอบ",
      submittedAt: "2026-11-10 10:30",
      notes: "รอเจ้าหน้าที่ตรวจสอบเอกสารคุณสมบัติ",
      timeline: [
        { title: "ส่งใบสมัครแล้ว", time: "10 พ.ย. 2569 10:30", done: true },
        { title: "เจ้าหน้าที่กำลังตรวจสอบ", time: "รอดำเนินการ", done: false },
        { title: "ผลการพิจารณา (อนุมัติ/ไม่อนุมัติ)", time: "-", done: false }
      ]
    },
    {
      id: "APP-2569-002",
      fullName: "นางสาวนภัสสร รัตนโชติ",
      studentId: "66010045",
      email: "napassorn.r@student.ac.th",
      phone: "082-345-6789",
      clubId: "club-02",
      clubName: "ชมรมดนตรีสากล",
      status: "approved",
      statusText: "อนุมัติแล้ว",
      submittedAt: "2026-11-08 14:15",
      notes: "ผ่านการพิจารณา ยินดีต้อนรับเข้าสู่ชมรม",
      timeline: [
        { title: "ส่งใบสมัครแล้ว", time: "08 พ.ย. 2569 14:15", done: true },
        { title: "เจ้าหน้าที่ตรวจสอบเรียบร้อย", time: "09 พ.ย. 2569 09:00", done: true },
        { title: "อนุมัติการสมัครสมาชิก", time: "09 พ.ย. 2569 11:20", done: true }
      ]
    },
    {
      id: "APP-2569-003",
      fullName: "นายปิยะวัฒน์ เจริญสุข",
      studentId: "66010088",
      email: "piyawat.c@student.ac.th",
      phone: "089-876-5432",
      clubId: "club-03",
      clubName: "ชมรมกีฬาและนันทนาการ",
      status: "rejected",
      statusText: "ไม่อนุมัติ",
      submittedAt: "2026-11-05 09:40",
      notes: "ไม่ผ่านเกณฑ์เนื่องจากมีตารางกิจกรรมชนกับการเรียนวิชาบังคับ",
      timeline: [
        { title: "ส่งใบสมัครแล้ว", time: "05 พ.ย. 2569 09:40", done: true },
        { title: "เจ้าหน้าที่ตรวจสอบเรียบร้อย", time: "06 พ.ย. 2569 13:00", done: true },
        { title: "ไม่อนุมัติการสมัคร", time: "06 พ.ย. 2569 15:45", done: true }
      ]
    },
    {
      id: "APP-2569-004",
      fullName: "นางสาวอริสา รุ่งเรือง",
      studentId: "66010112",
      email: "arisa.r@student.ac.th",
      phone: "084-567-8901",
      clubId: "club-05",
      clubName: "ชมรมบำเพ็ญประโยชน์และอาสาพัฒนา",
      status: "pending",
      statusText: "รอตรวจสอบ",
      submittedAt: "2026-11-12 16:20",
      notes: "",
      timeline: [
        { title: "ส่งใบสมัครแล้ว", time: "12 พ.ย. 2569 16:20", done: true },
        { title: "เจ้าหน้าที่กำลังตรวจสอบ", time: "รอดำเนินการ", done: false },
        { title: "ผลการพิจารณา (อนุมัติ/ไม่อนุมัติ)", time: "-", done: false }
      ]
    },
    {
      id: "APP-2569-005",
      fullName: "นายธนกร สุขเกษม",
      studentId: "66010156",
      email: "thanakorn.s@student.ac.th",
      phone: "083-456-7890",
      clubId: "club-04",
      clubName: "ชมรมศิลปะและการแสดง",
      status: "approved",
      statusText: "อนุมัติแล้ว",
      submittedAt: "2026-11-07 11:00",
      notes: "มีทักษะด้านการละครเวทีและดนตรีไทย",
      timeline: [
        { title: "ส่งใบสมัครแล้ว", time: "07 พ.ย. 2569 11:00", done: true },
        { title: "เจ้าหน้าที่ตรวจสอบเรียบร้อย", time: "08 พ.ย. 2569 10:15", done: true },
        { title: "อนุมัติการสมัครสมาชิก", time: "08 พ.ย. 2569 14:00", done: true }
      ]
    }
  ],

  // 3. รายชื่อสมาชิกชมรมที่ได้รับอนุมัติ (FR-06, FR-10)
  members: [
    {
      id: "MEM-001",
      memberCode: "MEM-2569-0045",
      fullName: "นางสาวนภัสสร รัตนโชติ",
      studentId: "66010045",
      clubId: "club-02",
      clubName: "ชมรมดนตรีสากล",
      email: "napassorn.r@student.ac.th",
      phone: "082-345-6789",
      joinDate: "09 พ.ย. 2569",
      status: "ปกติ",
      role: "สมาชิกทั่วไป"
    },
    {
      id: "MEM-002",
      memberCode: "MEM-2569-0156",
      fullName: "นายธนกร สุขเกษม",
      studentId: "66010156",
      clubId: "club-04",
      clubName: "ชมรมศิลปะและการแสดง",
      email: "thanakorn.s@student.ac.th",
      phone: "083-456-7890",
      joinDate: "08 พ.ย. 2569",
      status: "ปกติ",
      role: "กรรมการฝ่ายกิจกรรม"
    },
    {
      id: "MEM-003",
      memberCode: "MEM-2569-0089",
      fullName: "นายสมเกียรติ มั่นคง",
      studentId: "66010089",
      clubId: "club-01",
      clubName: "ชมรมคอมพิวเตอร์และนวัตกรรม",
      email: "somkiat.m@student.ac.th",
      phone: "085-111-2233",
      joinDate: "01 พ.ย. 2569",
      status: "ปกติ",
      role: "ประธานชมรม"
    },
    {
      id: "MEM-004",
      memberCode: "MEM-2569-0201",
      fullName: "นางสาวขวัญชนก ยิ่งยวด",
      studentId: "66010201",
      clubId: "club-03",
      clubName: "ชมรมกีฬาและนันทนาการ",
      email: "kwanchanok.y@student.ac.th",
      phone: "086-444-5566",
      joinDate: "03 พ.ย. 2569",
      status: "ปกติ",
      role: "สมาชิกทั่วไป"
    },
    {
      id: "MEM-005",
      memberCode: "MEM-2569-0230",
      fullName: "นายวรเมธ ศรีสวัสดิ์",
      studentId: "66010230",
      clubId: "club-05",
      clubName: "ชมรมบำเพ็ญประโยชน์และอาสาพัฒนา",
      email: "worameth.s@student.ac.th",
      phone: "087-777-8899",
      joinDate: "04 พ.ย. 2569",
      status: "ปกติ",
      role: "สมาชิกทั่วไป"
    }
  ],

  // 4. ข่าวสารและกิจกรรม (FR-08)
  newsAndEvents: [
    {
      id: "EVT-01",
      type: "event", // event | news
      typeName: "กิจกรรม",
      title: "สัมมนาเปิดบ้านชมรมประจำปีการศึกษา 2569 (Club Open House)",
      summary: "พบกับการแนะนำชมรม บูธกิจกรรม และสาธิตผลงานของทุกชมรมในสถานศึกษา",
      content: "ขอเชิญชวนนักเรียนและนักศึกษาทุกคนเข้าร่วมกิจกรรม Open House ภายในงานจะได้พบกับตัวแทนของแต่ละชมรม การแสดงดนตรี ซุ้มเกม และการเปิดรับสมัครสมาชิกรอบพิเศษ พร้อมรับหน่วยกิตกิจกรรมจิตอาสาเมื่อเข้าร่วมและสแกน QR Code เช็กชื่อ",
      date: "18 พ.ย. 2569",
      time: "13:00 - 16:30 น.",
      location: "หอประชุมใหญ่ อาคารเฉลิมพระเกียรติ",
      eventCode: "EVT-2026-01",
      isCheckInOpen: true,
      attendeesCount: 24,
      author: "เจ้าหน้าที่ฝ่ายกิจกรรมนักศึกษา",
      createdAt: "2026-11-05"
    },
    {
      id: "NEWS-01",
      type: "news",
      typeName: "ข่าวสาร",
      title: "ประกาศกำหนดการรับสมัครสมาชิกชมรม ภาคเรียนที่ 2/2569",
      summary: "เปิดรับสมัครตั้งแต่วันที่ 1 - 20 พฤศจิกายน 2569 ผ่านระบบออนไลน์",
      content: "นักศึกษาที่ประสงค์จะเข้าร่วมกิจกรรมชมรมในภาคเรียนนี้ สามารถยื่นใบสมัครออนไลน์ได้ตั้งแต่วันนี้ถึง 20 พฤศจิกายน เจ้าหน้าที่จะพิจารณาใบสมัครภายใน 3 วันทำการหลังส่งข้อมูล โปรดตรวจสอบสถานะผ่านระบบอย่างสม่ำเสมอ",
      date: "05 พ.ย. 2569",
      time: "09:00 น.",
      location: "ระบบออนไลน์",
      eventCode: null,
      isCheckInOpen: false,
      attendeesCount: 0,
      author: "งานกิจการนักศึกษา",
      createdAt: "2026-11-05"
    },
    {
      id: "EVT-02",
      type: "event",
      typeName: "กิจกรรม",
      title: "เวิร์กช็อปพัฒนาทักษะการเขียนโค้ดและ AI สำหรับผู้เริ่มต้น",
      summary: "จัดโดยชมรมคอมพิวเตอร์และนวัตกรรม ผู้สนใจเข้าร่วมได้ฟรี มีเกียรติบัตร",
      content: "กิจกรรมฝึกปฏิบัติการสร้างโมเดล AI เบื้องต้นและพัฒนา Web Application ด้วย HTML/CSS/JavaScript ผู้เข้าร่วมควรนำคอมพิวเตอร์พกพามาด้วย สมาชิกชมรมสามารถสแกนเช็กชื่อเพื่อบันทึกประวัติการอบรมได้",
      date: "25 พ.ย. 2569",
      time: "09:00 - 12:00 น.",
      location: "ห้องปฏิบัติการคอมพิวเตอร์ 402 อาคาร 4",
      eventCode: "EVT-2026-02",
      isCheckInOpen: true,
      attendeesCount: 15,
      author: "ชมรมคอมพิวเตอร์และนวัตกรรม",
      createdAt: "2026-11-08"
    },
    {
      id: "NEWS-02",
      type: "news",
      typeName: "ข่าวสาร",
      title: "ขั้นตอนการเปิดใช้งานและแสดงบัตรสมาชิกดิจิทัล (Digital Card)",
      summary: "สมาชิกที่ได้รับการอนุมัติแล้วสามารถเปิดดูบัตรสมาชิกพร้อม QR Code เพื่อเข้าร่วมกิจกรรม",
      content: "เมื่อใบสมัครได้รับการอนุมัติ สถานะของบัญชีจะเปลี่ยนเป็นสมาชิกชมรมโดยอัตโนมัติ สมาชิกสามารถเข้าเมนู 'บัตรสมาชิกดิจิทัล' เพื่อแสดงบัตรประจำตัวสมาชิกดิจิทัลต่อเจ้าหน้าที่ในการเข้าร่วมกิจกรรมต่าง ๆ ได้ทันที",
      date: "10 พ.ย. 2569",
      time: "11:30 น.",
      location: "ระบบออนไลน์",
      eventCode: null,
      isCheckInOpen: false,
      attendeesCount: 0,
      author: "งานทะเบียนสมาชิก",
      createdAt: "2026-11-10"
    }
  ],

  // 5. ประวัติการเช็กชื่อกิจกรรม (FR-09, NFR-06 - ป้องกันการเช็กชื่อซ้ำ)
  attendances: [
    {
      eventId: "EVT-01",
      eventCode: "EVT-2026-01",
      studentId: "66010045",
      fullName: "นางสาวนภัสสร รัตนโชติ",
      checkedInAt: "18 พ.ย. 2569 13:10"
    }
  ],

  // 6. ข้อมูลจำลองผู้ใช้งานปัจจุบัน (Session Simulation)
  currentUser: {
    role: "applicant", // 'guest' | 'applicant' | 'member' | 'officer'
    fullName: "นายกิตติศักดิ์ พัฒนกิจ",
    studentId: "66010023",
    email: "kittisak.p@student.ac.th",
    phone: "081-234-5678",
    memberCode: "MEM-2569-0023",
    clubId: "club-01",
    clubName: "ชมรมคอมพิวเตอร์และนวัตกรรม",
    applicationId: "APP-2569-001"
  }
};

// Export to window
window.MockDatabase = MockDatabase;
