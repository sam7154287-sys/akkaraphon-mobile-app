<?php
/**
 * includes/form_validator.php
 * ไฟล์รวมฟังก์ชันสำหรับทำความสะอาดข้อมูล (Sanitization)
 * และตรวจสอบความถูกต้องของข้อมูลฝั่ง Server (Server-Side Validation)
 * ใช้ Vanilla PHP ล้วน ไม่ใช้ Framework และยังไม่เชื่อมต่อฐานข้อมูล
 */

/**
 * ป้องกัน XSS (Cross-Site Scripting) ด้วย htmlspecialchars
 * ใช้ทุกครั้งก่อนนำข้อความที่ผู้ใช้กรอกไปแสดงใน HTML
 */
function escapeHtml(?string $value): string
{
    return htmlspecialchars($value ?? '', ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/**
 * ตัดช่องว่างหัว-ท้ายออกจากข้อความที่ผู้ใช้ส่งมา
 */
function cleanInput(mixed $value): string
{
    if (!is_string($value)) {
        return '';
    }
    return trim($value);
}

/**
 * รายชื่อชมรมที่อนุญาตในระบบ (ตรงกับข้อมูลต้นแบบใน js/mock-data.js)
 * ใช้ตรวจสอบฝั่ง Server เพื่อป้องกันการแก้ไขค่า <select> จากหน้าเว็บ
 */
function getAllowedClubs(): array
{
    return [
        'club-01' => 'ชมรมคอมพิวเตอร์และนวัตกรรม',
        'club-02' => 'ชมรมดนตรีสากล',
        'club-03' => 'ชมรมกีฬาและนันทนาการ',
        'club-04' => 'ชมรมศิลปะและการแสดง',
        'club-05' => 'ชมรมบำเพ็ญประโยชน์และอาสาพัฒนา',
    ];
}

/**
 * ตรวจสอบรหัสนักเรียน/นักศึกษา (ตัวเลข 8-10 หลัก)
 */
function isValidStudentId(string $studentId): bool
{
    return preg_match('/^\d{8,10}$/', $studentId) === 1;
}

/**
 * ตรวจสอบเบอร์โทรศัพท์ไทย (ขึ้นต้นด้วย 0 และมีตัวเลข 9-10 หลัก)
 */
function isValidPhone(string $phone): bool
{
    $normalized = str_replace(['-', ' '], '', $phone);
    return preg_match('/^0\d{8,9}$/', $normalized) === 1;
}

/**
 * ตรวจสอบช่องทางติดต่อ (อีเมล หรือ เบอร์โทรศัพท์)
 */
function isValidContactChannel(string $contact): bool
{
    $isEmail = filter_var($contact, FILTER_VALIDATE_EMAIL) !== false;
    return $isEmail || isValidPhone($contact);
}

/**
 * สร้างข้อความซ่อนรหัสผ่าน (ไม่แสดงรหัสผ่านจริงกลับบนหน้าจอ)
 */
function maskPassword(string $password): string
{
    $length = mb_strlen($password, 'UTF-8');
    return str_repeat('•', min($length, 12)) . " (ความยาว {$length} ตัวอักษร — ซ่อนเพื่อความปลอดภัย)";
}

/**
 * ตรวจสอบข้อมูลตามประเภทของฟอร์มที่ส่งมา
 *
 * @param string $formType ค่าจาก hidden input ชื่อ form_type
 * @param array  $post     ข้อมูลจาก $_POST
 * @return array{
 *   validFormType: bool,
 *   formTitle: string,
 *   returnView: string,
 *   errors: array<string, string>,
 *   displayFields: array<int, array{label: string, value: string}>
 * }
 */
function processAndValidateForm(string $formType, array $post): array
{
    switch ($formType) {
        case 'login':
            return validateLoginForm($post);
        case 'register':
            return validateRegisterForm($post);
        case 'apply':
            return validateApplyForm($post);
        case 'checkin':
            return validateCheckinForm($post);
        case 'create_news':
            return validateCreateNewsForm($post);
        case 'edit_member':
            return validateEditMemberForm($post);
        default:
            return [
                'validFormType' => false,
                'formTitle' => 'ไม่รู้จักประเภทฟอร์ม',
                'returnView' => 'view-home',
                'errors' => ['form_type' => 'ไม่พบประเภทของฟอร์มที่ส่งมา (form_type ไม่ถูกต้อง)'],
                'displayFields' => [],
            ];
    }
}

/**
 * 1. ตรวจสอบฟอร์มเข้าสู่ระบบ (Login)
 */
function validateLoginForm(array $post): array
{
    $username = cleanInput($post['username'] ?? '');
    $password = (string) ($post['password'] ?? '');
    $errors = [];

    if ($username === '') {
        $errors['username'] = 'กรุณากรอกรหัสผู้ใช้ / อีเมล / รหัสนักศึกษา';
    } elseif (mb_strlen($username, 'UTF-8') > 100) {
        $errors['username'] = 'รหัสผู้ใช้ต้องมีความยาวไม่เกิน 100 ตัวอักษร';
    }

    if (trim($password) === '') {
        $errors['password'] = 'กรุณากรอกรหัสผ่าน';
    }

    return [
        'validFormType' => true,
        'formTitle' => 'ฟอร์มเข้าสู่ระบบ (Login)',
        'returnView' => 'view-login',
        'errors' => $errors,
        'displayFields' => [
            ['label' => 'รหัสผู้ใช้ / อีเมล / รหัสนักศึกษา', 'value' => $username],
            ['label' => 'รหัสผ่าน', 'value' => $password !== '' ? maskPassword($password) : '-'],
        ],
    ];
}

/**
 * 2. ตรวจสอบฟอร์มสมัครบัญชีผู้ใช้ใหม่ (Register)
 */
function validateRegisterForm(array $post): array
{
    $fullName = cleanInput($post['full_name'] ?? '');
    $studentId = cleanInput($post['student_id'] ?? '');
    $contact = cleanInput($post['contact'] ?? '');
    $password = (string) ($post['password'] ?? '');
    $confirmPassword = (string) ($post['confirm_password'] ?? '');
    $errors = [];

    if ($fullName === '') {
        $errors['full_name'] = 'กรุณากรอกชื่อ-นามสกุล';
    } elseif (mb_strlen($fullName, 'UTF-8') > 120) {
        $errors['full_name'] = 'ชื่อ-นามสกุลต้องไม่เกิน 120 ตัวอักษร';
    }

    if ($studentId === '') {
        $errors['student_id'] = 'กรุณากรอกรหัสนักเรียน/นักศึกษา';
    } elseif (!isValidStudentId($studentId)) {
        $errors['student_id'] = 'รหัสนักเรียน/นักศึกษาต้องเป็นตัวเลข 8-10 หลัก (เช่น 66010023)';
    }

    if ($contact === '') {
        $errors['contact'] = 'กรุณากรอกอีเมลหรือเบอร์โทรศัพท์';
    } elseif (!isValidContactChannel($contact)) {
        $errors['contact'] = 'รูปแบบอีเมลหรือเบอร์โทรศัพท์ไม่ถูกต้อง';
    }

    if (mb_strlen($password, 'UTF-8') < 6) {
        $errors['password'] = 'รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร';
    }

    if ($confirmPassword === '') {
        $errors['confirm_password'] = 'กรุณากรอกยืนยันรหัสผ่าน';
    } elseif ($confirmPassword !== $password) {
        $errors['confirm_password'] = 'รหัสผ่านยืนยันไม่ตรงกับรหัสผ่านด้านบน';
    }

    return [
        'validFormType' => true,
        'formTitle' => 'ฟอร์มสมัครบัญชีผู้ใช้ใหม่ (Register)',
        'returnView' => 'view-register',
        'errors' => $errors,
        'displayFields' => [
            ['label' => 'ชื่อ-นามสกุล', 'value' => $fullName],
            ['label' => 'รหัสนักเรียน/นักศึกษา', 'value' => $studentId],
            ['label' => 'อีเมลหรือเบอร์โทรศัพท์', 'value' => $contact],
            ['label' => 'รหัสผ่าน', 'value' => $password !== '' ? maskPassword($password) : '-'],
        ],
    ];
}

/**
 * 3. ตรวจสอบฟอร์มสมัครสมาชิกชมรม (Club Membership Application)
 */
function validateApplyForm(array $post): array
{
    $fullName = cleanInput($post['full_name'] ?? '');
    $studentId = cleanInput($post['student_id'] ?? '');
    $contact = cleanInput($post['contact'] ?? '');
    $clubId = cleanInput($post['club_id'] ?? '');
    $allowedClubs = getAllowedClubs();
    $errors = [];

    if ($fullName === '') {
        $errors['full_name'] = 'กรุณากรอกชื่อ-นามสกุล';
    } elseif (mb_strlen($fullName, 'UTF-8') > 120) {
        $errors['full_name'] = 'ชื่อ-นามสกุลต้องไม่เกิน 120 ตัวอักษร';
    }

    if ($studentId === '') {
        $errors['student_id'] = 'กรุณากรอกรหัสนักเรียน/นักศึกษา';
    } elseif (!isValidStudentId($studentId)) {
        $errors['student_id'] = 'รหัสนักเรียน/นักศึกษาต้องเป็นตัวเลข 8-10 หลัก (เช่น 66010023)';
    }

    if ($contact === '') {
        $errors['contact'] = 'กรุณาระบุช่องทางติดต่อ (อีเมลหรือเบอร์โทรศัพท์)';
    } elseif (!isValidContactChannel($contact)) {
        $errors['contact'] = 'รูปแบบช่องทางติดต่อไม่ถูกต้อง (กรุณาระบุอีเมลหรือเบอร์โทรศัพท์ 9-10 หลัก)';
    }

    if ($clubId === '') {
        $errors['club_id'] = 'กรุณาเลือกชมรมที่ต้องการสมัคร';
    } elseif (!array_key_exists($clubId, $allowedClubs)) {
        $errors['club_id'] = 'ไม่พบชมรมที่เลือกในระบบ';
    }

    $clubName = $allowedClubs[$clubId] ?? $clubId;

    return [
        'validFormType' => true,
        'formTitle' => 'ใบสมัครสมาชิกชมรม (Club Application)',
        'returnView' => 'view-apply-step1',
        'errors' => $errors,
        'displayFields' => [
            ['label' => 'ชื่อ-นามสกุล', 'value' => $fullName],
            ['label' => 'รหัสนักเรียน/นักศึกษา', 'value' => $studentId],
            ['label' => 'ช่องทางติดต่อ', 'value' => $contact],
            ['label' => 'ชมรมที่สมัคร', 'value' => "{$clubName} ({$clubId})"],
        ],
    ];
}

/**
 * 4. ตรวจสอบฟอร์มเช็กชื่อกิจกรรม (Manual Event Check-in)
 */
function validateCheckinForm(array $post): array
{
    $eventCode = strtoupper(cleanInput($post['event_code'] ?? ''));
    $errors = [];

    if ($eventCode === '') {
        $errors['event_code'] = 'กรุณากรอกรหัสกิจกรรม';
    } elseif (preg_match('/^[A-Z0-9\-]{3,30}$/', $eventCode) !== 1) {
        $errors['event_code'] = 'รหัสกิจกรรมควรเป็นตัวอักษรภาษาอังกฤษ ตัวเลข หรือขีด (-) ความยาว 3-30 ตัวอักษร';
    }

    return [
        'validFormType' => true,
        'formTitle' => 'ฟอร์มเช็กชื่อเข้าร่วมกิจกรรม (Event Check-in)',
        'returnView' => 'view-qr-checkin',
        'errors' => $errors,
        'displayFields' => [
            ['label' => 'รหัสกิจกรรม', 'value' => $eventCode],
            ['label' => 'เวลาที่ส่งข้อมูลถึง Server', 'value' => date('Y-m-d H:i:s')],
        ],
    ];
}

/**
 * 5. ตรวจสอบฟอร์มสร้างข่าวสาร/กิจกรรม (Officer Create News)
 */
function validateCreateNewsForm(array $post): array
{
    $newsType = cleanInput($post['news_type'] ?? '');
    $title = cleanInput($post['news_title'] ?? '');
    $content = cleanInput($post['news_content'] ?? '');
    $date = cleanInput($post['news_date'] ?? '');
    $time = cleanInput($post['news_time'] ?? '');
    $location = cleanInput($post['news_location'] ?? '');
    $errors = [];

    $allowedTypes = [
        'news' => 'ข่าวสารทั่วไป',
        'event' => 'กิจกรรมชมรม (มีระบบเช็กชื่อด้วย QR Code)',
    ];

    if (!array_key_exists($newsType, $allowedTypes)) {
        $errors['news_type'] = 'ประเภทประกาศไม่ถูกต้อง';
    }

    if ($title === '') {
        $errors['news_title'] = 'กรุณากรอกหัวข้อประกาศ';
    } elseif (mb_strlen($title, 'UTF-8') > 200) {
        $errors['news_title'] = 'หัวข้อประกาศต้องไม่เกิน 200 ตัวอักษร';
    }

    if ($content === '') {
        $errors['news_content'] = 'กรุณากรอกรายละเอียดเนื้อหา';
    }

    return [
        'validFormType' => true,
        'formTitle' => 'ฟอร์มสร้างข่าวสาร / กิจกรรม (Create News/Event)',
        'returnView' => 'view-officer-create-news',
        'errors' => $errors,
        'displayFields' => [
            ['label' => 'ประเภทประกาศ', 'value' => $allowedTypes[$newsType] ?? $newsType],
            ['label' => 'หัวข้อประกาศ', 'value' => $title],
            ['label' => 'รายละเอียดเนื้อหา', 'value' => $content],
            ['label' => 'วันที่จัดกิจกรรม', 'value' => $date !== '' ? $date : '-'],
            ['label' => 'เวลา', 'value' => $time !== '' ? $time : '-'],
            ['label' => 'สถานที่จัดกิจกรรม', 'value' => $location !== '' ? $location : '-'],
        ],
    ];
}

/**
 * 6. ตรวจสอบฟอร์มแก้ไขข้อมูลสมาชิก (Officer Edit Member)
 */
function validateEditMemberForm(array $post): array
{
    $memberId = cleanInput($post['member_id'] ?? '');
    $memberName = cleanInput($post['member_name'] ?? '');
    $memberRole = cleanInput($post['member_role'] ?? '');
    $memberPhone = cleanInput($post['member_phone'] ?? '');
    $errors = [];

    if ($memberId === '') {
        $errors['member_id'] = 'ไม่พบรหัสอ้างอิงสมาชิก';
    }

    if ($memberName === '') {
        $errors['member_name'] = 'กรุณากรอกชื่อ-นามสกุลสมาชิก';
    }

    if ($memberRole === '') {
        $errors['member_role'] = 'กรุณากรอกบทบาทในชมรม';
    }

    if ($memberPhone !== '' && !isValidPhone($memberPhone)) {
        $errors['member_phone'] = 'รูปแบบเบอร์โทรศัพท์ไม่ถูกต้อง (ต้องขึ้นต้นด้วย 0 และมี 9-10 หลัก)';
    }

    return [
        'validFormType' => true,
        'formTitle' => 'ฟอร์มแก้ไขข้อมูลสมาชิก (Edit Member)',
        'returnView' => 'view-officer-members',
        'errors' => $errors,
        'displayFields' => [
            ['label' => 'รหัสอ้างอิงสมาชิก', 'value' => $memberId],
            ['label' => 'ชื่อ-นามสกุล', 'value' => $memberName],
            ['label' => 'บทบาทในชมรม', 'value' => $memberRole],
            ['label' => 'เบอร์โทรศัพท์', 'value' => $memberPhone !== '' ? $memberPhone : '-'],
        ],
    ];
}
