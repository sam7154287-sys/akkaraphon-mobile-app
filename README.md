# ระบบสมัครสมาชิกชมรม (Club Membership Registration System) — Modern Blue Pixel UI & PHP Form Handler

เว็บแอปพลิเคชันสำหรับ **ระบบสมัครสมาชิกชมรม** ในสไตล์ **Modern Blue Pixel UI (Retro-Futuristic 8-Bit / 16-Bit Cyber Design)** พัฒนาตามเอกสารข้อกำหนดความต้องการ ([Akkaraphon-Requirements.md](docs/Akkaraphon-Requirements.md)) และเอกสารการออกแบบระบบ ([Akkaraphon-Design (1).md](docs/Akkaraphon-Design%20(1).md)) ด้วย **HTML5, CSS3, Vanilla JavaScript** และเชื่อมต่อการรับ–ตรวจสอบฟอร์มฝั่งเซิร์ฟเวอร์ด้วย **Vanilla PHP** (ไม่ใช้ Framework หรือ Library ภายนอก)

> ⚠️ **สถานะการเชื่อมต่อฐานข้อมูล (Important Notice):**  
> โปรเจกต์นี้รองรับการทำงานร่วมกับ **PHP Server-Side Form Handling (`process_form.php`)** แล้ว แต่ **ยังไม่มีการเชื่อมต่อฐานข้อมูล MySQL หรือการจัดเก็บไฟล์ถาวร** ข้อมูลจำลองในหน้าเว็บทำงานบน Client Memory (`js/mock-data.js`) และฝั่ง PHP จะประมวลผล/ตรวจสอบข้อมูลจาก `$_POST` พร้อมแสดงผลยืนยันกลับอย่างปลอดภัยเท่านั้น

---

## 1. โครงสร้างโปรเจกต์

```text
akkaraphon-mobileapp-backend/
├── docs/
│   ├── Akkaraphon-Requirements.md   # เอกสารความต้องการระบบ (Requirements v1.0)
│   └── Akkaraphon-Design (1).md     # เอกสารออกแบบระบบ, Sitemap, User Flow และ Wireframes
├── css/
│   ├── style.css                    # Design Tokens, Cyber Pixel Palette, Scanline Grid และ Typography
│   ├── components.css               # คอมโพเนนต์ Pixel UI (ปุ่ม 3D Bevel, การ์ด, บัตร 8-Bit VIP Pass, QR Scanner HUD)
│   └── responsive.css               # Mobile-first Breakpoints, Bottom Dock และ Mobile Frame Simulator
├── js/
│   ├── mock-data.js                 # ข้อมูลจำลอง (MockDatabase) ใน Client Memory สำหรับแสดงผลและทดสอบ UI
│   ├── validation.js                # การตรวจสอบข้อมูลฝั่ง Client (FormValidator) ตาม NFR-02 และ NFR-05
│   ├── navigation.js                # ระบบเปลี่ยนหน้าจอแบบ SPA (Hash Navigation), เมนูล่าง และ Demo Role Switcher
│   └── app.js                       # Controller หลัก, จัดการ Event ฟอร์ม, สร้าง QR Code SVG และแจ้งเตือน
├── includes/
│   └── form_validator.php           # ฟังก์ชัน Sanitization และ Server-Side Validation (Vanilla PHP)
├── index.html                       # หน้าหลักของระบบ (SPA Views ทั้งหมดสำหรับผู้สมัคร สมาชิก และเจ้าหน้าที่)
├── process_form.php                 # ตัวรับคำขอ HTTP POST จากฟอร์ม ตรวจสอบข้อมูลฝั่ง Server และแสดงผลลัพธ์
└── README.md                        # เอกสารคู่มือโปรเจกต์และการทดสอบระบบ
```

---

## 2. ความสามารถหลักของระบบ (Functional Requirements)

| รหัส | ความสามารถ (FR) | หน้าจอใน `index.html` | รายละเอียดการทำงาน |
|---|---|---|---|
| **FR-01** | สมัครบัญชีและเข้าสู่ระบบ | `view-login`, `view-register` | ตรวจสอบรูปแบบข้อมูลทั้งฝั่ง Client/Server และส่งเข้า `process_form.php` |
| **FR-02** | กรอกใบสมัครสมาชิก | `view-apply-step1` | กรอกชื่อ รหัสนักศึกษา ช่องทางติดต่อ และเลือกชมรม (`club-01` ถึง `club-05`) |
| **FR-03** | ส่งและบันทึกใบสมัคร | `view-apply-step2` | ตรวจสอบสรุปข้อมูลก่อนส่ง `POST` ไปยัง `process_form.php` |
| **FR-04** | ตรวจสอบสถานะการสมัคร | `view-status` | แสดงแถบสถานะ (รอตรวจสอบ / อนุมัติ / ไม่อนุมัติ) และ Timeline Checkpoint |
| **FR-05** | จัดการใบสมัคร (เจ้าหน้าที่) | `view-officer-applications` | ค้นหา กรองตามสถานะ/ชมรม และพิจารณาอนุมัติหรือไม่อนุมัติ |
| **FR-06** | จัดการข้อมูลสมาชิก | `view-officer-members` | ค้นหา ดูรายละเอียด และฟอร์มแก้ไขข้อมูลสมาชิกที่ส่งไปยัง `process_form.php` |
| **FR-07** | รายงานข้อมูลสมาชิก | `view-officer-dashboard`, `view-officer-reports` | แดชบอร์ดสรุปยอดผู้สมัคร/สมาชิก และตารางสัดส่วนสมาชิกแยกตามชมรม |
| **FR-08** | แจ้งข่าวสารและกิจกรรม | `view-news`, `view-officer-create-news` | กระดานข่าวสาร ค้นหา กรองประเภท และฟอร์มสร้างประกาศ/กิจกรรม |
| **FR-09** | เช็กชื่อด้วย QR Code | `view-qr-checkin`, `view-officer-event-qr` | จำลองการสแกน QR, กรอกรหัสกิจกรรมส่ง `process_form.php` และป้องกันเช็กชื่อซ้ำ (NFR-06) |
| **FR-10** | บัตรสมาชิกดิจิทัล | `view-card` | บัตร 8-Bit VIP Pass แสดงชื่อ รหัสสมาชิก ชมรม และ QR Code ประจำตัวแบบ SVG |

---

## 3. การทำงานฝั่ง Backend (Vanilla PHP Form Handler)

ไฟล์ `process_form.php` และ `includes/form_validator.php` รองรับคำขอ `HTTP POST` จากแบบฟอร์มในหน้าเว็บ โดยจำแนกตามค่า hidden input `form_type` ดังนี้:

| `form_type` | ฟอร์มต้นทาง | เงื่อนไขการตรวจสอบฝั่ง Server (`includes/form_validator.php`) |
|---|---|---|
| `login` | เข้าสู่ระบบ (`#form-login`) | ตรวจสอบ `username` ไม่ว่าง (ไม่เกิน 100 ตัวอักษร) และ `password` ไม่ว่าง |
| `register` | สมัครบัญชีใหม่ (`#form-register`) | ตรวจสอบชื่อ-นามสกุล, รหัสนักศึกษา (ตัวเลข 8–10 หลัก), อีเมลหรือเบอร์โทรไทย (ขึ้นต้น `0` 9–10 หลัก), รหัสผ่าน >= 6 ตัวอักษร และยืนยันรหัสผ่านตรงกัน |
| `apply` | สมัครสมาชิกชมรม (`#form-apply-confirm`) | ตรวจสอบชื่อ, รหัสนักศึกษา, ช่องทางติดต่อ และตรวจสอบ `club_id` กับ Whitelist ชมรมที่อนุญาต (`getAllowedClubs()`) |
| `checkin` | เช็กชื่อกิจกรรม (`#form-manual-checkin`) | ตรวจสอบรหัสกิจกรรม `event_code` รูปแบบ `[A-Z0-9-]` ความยาว 3–30 ตัวอักษร |
| `create_news` | สร้างข่าวสาร/กิจกรรม (`#form-create-news`) | ตรวจสอบ `news_type` (`news` หรือ `event`), หัวข้อไม่เกิน 200 ตัวอักษร และรายละเอียดเนื้อหา |
| `edit_member` | แก้ไขข้อมูลสมาชิก (`#form-edit-member`) | ตรวจสอบ `member_id`, `member_name`, `member_role` และรูปแบบเบอร์โทร (ถ้ามีการระบุ) |

### แนวทางความปลอดภัยที่มีใน PHP Handler
- **Strict Types & UTF-8:** ใช้ `declare(strict_types=1);` และตั้งค่า Timezone เป็น `Asia/Bangkok`
- **Sanitization & XSS Protection:** ทำความสะอาดอินพุตด้วย `cleanInput()` (`trim()`) และเข้ารหัสข้อความทุกครั้งก่อนแสดงผล HTML ด้วย `escapeHtml()` (`htmlspecialchars(..., ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8')`)
- **Password Masking:** ไม่แสดงรหัสผ่านจริงกลับบนหน้าจอ โดยใช้ `maskPassword()` ปิดบังค่าที่ผู้ใช้ส่งมา
- **Server-Side Whitelist:** ตรวจสอบค่าตัวเลือกชมรม (`club_id`) และประเภทประกาศ (`news_type`) ฝั่งเซิร์ฟเวอร์ซ้ำเพื่อป้องกันการปลอมแปลงค่าจากฝั่ง Client

---

## 4. เอกลักษณ์การออกแบบ Modern Blue Pixel UI

1. **Pixel Geometry:** ขอบเหลี่ยมคมชัดไร้ความโค้งมน พร้อมกรอบพิกเซลและ Hard Drop Shadows (`#02050c`)
2. **Arcade Tactile Buttons:** ปุ่มสไตล์ 3D Pixel Bevel พร้อมเอฟเฟกต์กดปุ่มเมื่อคลิก
3. **Modern Cyber Blue Palette:** โทนสีน้ำเงินเข้มอวกาศ (`#070d19`, `#0a1426`, `#0f1e38`) ตัดกับสีฟ้าอิเล็กทริก (`#00f0ff`, `#38bdf8`, `#0284c7`)
4. **CRT Scanline & Grid:** พื้นหลังตารางพิกเซลและเส้น Scanline จำลองบรรยากาศจอ CRT
5. **Arcade Thai Typography:** ใช้ฟอนต์ **Chakra Petch**, **Prompt**, **Silkscreen** และ **Press Start 2P** ผ่าน Google Fonts

---

## 5. วิธีติดตั้งและรันใช้งาน (Setup & Testing)

เนื่องจากฟอร์มใน `index.html` ส่งข้อมูลไปยัง `process_form.php` จึงแนะนำให้รันผ่านเว็บเซิร์ฟเวอร์ที่รองรับ **PHP (8.x)** เช่น XAMPP หรือ PHP Built-in Web Server:

### วิธีที่ 1: รันผ่าน XAMPP (Apache + PHP)
1. วางโฟลเดอร์โปรเจกต์ไว้ใน `C:\xampp\htdocs\akkaraphon-mobileapp-backend\`
2. เปิด **XAMPP Control Panel** แล้วกด Start ที่โมดูล **Apache**
3. เปิดเบราว์เซอร์แล้วไปที่:
   ```text
   http://localhost/akkaraphon-mobileapp-backend/
   ```

### วิธีที่ 2: รันผ่าน PHP Built-in Server (Command Line)
```powershell
cd C:\xampp\htdocs\akkaraphon-mobileapp-backend
php -S localhost:8000
```
จากนั้นเปิดเบราว์เซอร์ไปที่ `http://localhost:8000/`

### วิธีทดสอบฟีเจอร์ภายในแอป
- **ทดสอบมุมมองมือถือ:** กดปุ่ม **"📱 สลับมุมมอง"** บน Header เพื่อเปิดโหมดกรอบมือถือจำลอง (`mobile-frame-mode`) หรือใช้ DevTools (`F12` -> `Ctrl + Shift + M`)
- **สลับบทบาทผู้ใช้งาน (Demo Role Switcher):** เลือกบทบาท **ผู้สมัคร**, **สมาชิกชมรม** หรือ **เจ้าหน้าที่** ที่แถบควบคุมใต้ Header เพื่อทดสอบหน้าจอและสิทธิ์การใช้งานแต่ละกลุ่ม
- **ทดสอบ Server Validation:** ลองส่งฟอร์มที่กรอกข้อมูลไม่ครบหรือผิดรูปแบบเพื่อดูผลลัพธ์การตรวจสอบจาก `process_form.php` (หรือเปิด `process_form.php` ตรง ๆ เพื่อดูการจัดการ HTTP `GET`)
