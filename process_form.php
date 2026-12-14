<?php
/**
 * process_form.php
 * ตัวจัดการรับข้อมูลจากฟอร์ม (PHP Form Handler)
 * - รับข้อมูลผ่าน HTTP POST ($_POST)
 * - ตรวจสอบความถูกต้องฝั่ง Server ก่อนประมวลผล
 * - แสดงผลข้อมูลที่ผู้ใช้ส่งมาอย่างปลอดภัยด้วย htmlspecialchars()
 * - ยังไม่เชื่อมต่อ MySQL/Database (ไม่มีการบันทึกข้อมูลจริง)
 */

declare(strict_types=1);
date_default_timezone_set('Asia/Bangkok');

require_once __DIR__ . '/includes/form_validator.php';

$isPostRequest = ($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST';
$result = null;
$hasErrors = true;
$returnUrl = 'index.html';

if ($isPostRequest) {
    $formType = cleanInput($_POST['form_type'] ?? '');
    $result = processAndValidateForm($formType, $_POST);
    $hasErrors = !empty($result['errors']);
    $returnUrl = 'index.html#' . rawurlencode($result['returnView']);
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>ผลการประมวลผลฟอร์ม (PHP Form Handler) - ระบบสมัครสมาชิกชมรม</title>

  <!-- ฟอนต์และ CSS ชุดเดียวกับหน้าหลัก เพื่อคง UI เดิม 100% -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;500;600;700&family=Press+Start+2P&family=Prompt:wght@400;500;600;700&family=Silkscreen:wght@400;700&display=swap" rel="stylesheet">

  <link rel="stylesheet" href="css/style.css">
  <link rel="stylesheet" href="css/components.css">
  <link rel="stylesheet" href="css/responsive.css">
</head>
<body class="pixel-theme">

  <!-- พื้นหลัง Pixel Matrix & Scanline เดิม -->
  <div class="pixel-bg-grid" aria-hidden="true">
    <div class="pixel-scanline"></div>
  </div>

  <aside class="global-mock-banner" style="display: block;" aria-label="แถบแจ้งเตือนการทำงานของ PHP">
    🐘 <strong>[PHP SERVER HANDLER]</strong> ประมวลผลคำขอฝั่ง Server เรียบร้อย (ยังไม่มีการเชื่อมต่อ Database จริง)
  </aside>

  <div class="app-shell-frame">
    <header class="app-header">
      <a href="index.html" class="brand-wrapper" style="text-decoration: none; color: inherit;">
        <div class="brand-logo-icon">👾</div>
        <div>
          <div class="brand-title">ระบบสมัครสมาชิกชมรม</div>
          <div class="brand-subtitle">PHP Form Handler • Vanilla PHP</div>
        </div>
      </a>
      <div class="header-actions">
        <span class="role-badge role-applicant">SERVER RESPONSE</span>
      </div>
    </header>

    <main class="app-container">
      <?php if (!$isPostRequest): ?>
        <!-- กรณีเปิดไฟล์ process_form.php โดยตรงด้วย GET -->
        <div class="view-header">
          <h2 class="view-title">ไม่พบข้อมูลฟอร์มที่ส่งมา</h2>
          <div class="view-desc">หน้านี้สำหรับรับข้อมูลจากฟอร์มด้วยวิธี HTTP POST เท่านั้น</div>
        </div>

        <div class="card status-card">
          <div class="status-header">
            <div>
              <div class="text-sm text-muted">HTTP Request Method</div>
              <div class="font-bold text-lg"><?= escapeHtml($_SERVER['REQUEST_METHOD'] ?? 'GET') ?></div>
            </div>
            <span class="status-badge badge-pending">รอข้อมูลจากฟอร์ม</span>
          </div>

          <p class="text-sm text-muted mb-3">
            กรุณากรอกและส่งข้อมูลผ่านแบบฟอร์มในหน้าหลักของเว็บไซต์ เพื่อทดสอบการทำงานของ PHP Form Handler
          </p>

          <a href="index.html" class="btn btn-primary btn-block">⬅️ กลับไปหน้าหลัก (index.html)</a>
        </div>

      <?php elseif ($hasErrors): ?>
        <!-- กรณีตรวจสอบข้อมูลฝั่ง Server ไม่ผ่าน (Validation Errors) -->
        <div class="view-header">
          <h2 class="view-title">ตรวจสอบข้อมูลไม่ผ่าน (Server Validation)</h2>
          <div class="view-desc"><?= escapeHtml($result['formTitle']) ?></div>
        </div>

        <div class="card status-card">
          <div class="status-header">
            <div>
              <div class="text-sm text-muted">ผลการตรวจสอบฝั่ง Server</div>
              <div class="font-bold text-lg">พบข้อผิดพลาด <?= count($result['errors']) ?> รายการ</div>
            </div>
            <span class="status-badge badge-rejected">❌ ข้อมูลไม่ถูกต้อง</span>
          </div>

          <div class="summary-card">
            <?php foreach ($result['errors'] as $field => $message): ?>
              <div class="summary-row" style="flex-direction: column; gap: 4px;">
                <span class="label">ฟิลด์: <?= escapeHtml((string) $field) ?></span>
                <span class="value" style="color: var(--status-rejected);">• <?= escapeHtml($message) ?></span>
              </div>
            <?php endforeach; ?>
          </div>

          <div class="prototype-notice-box my-3">
            <div class="prototype-badge">🛡️ SERVER-SIDE VALIDATION</div>
            <div class="text-xs text-muted mt-1 leading-relaxed">
              ระบบ PHP ปฏิเสธการประมวลผลเนื่องจากข้อมูลที่ส่งมาไม่ตรงตามเงื่อนไขที่กำหนด กรุณากลับไปแก้ไขข้อมูลให้ถูกต้อง
            </div>
          </div>

          <div class="summary-actions mt-3">
            <a href="<?= escapeHtml($returnUrl) ?>" class="btn btn-primary btn-block">⬅️ กลับไปแก้ไขข้อมูลในฟอร์ม</a>
          </div>
        </div>

      <?php else: ?>
        <!-- กรณีข้อมูลผ่านการตรวจสอบฝั่ง Server ทั้งหมด -->
        <div class="view-header">
          <h2 class="view-title">รับข้อมูลจากฟอร์มสำเร็จ</h2>
          <div class="view-desc"><?= escapeHtml($result['formTitle']) ?></div>
        </div>

        <div class="card status-card">
          <div class="status-header">
            <div>
              <div class="text-sm text-muted">สถานะการรับข้อมูล</div>
              <div class="font-bold text-lg">ตรวจสอบฝั่ง Server ผ่านแล้ว</div>
            </div>
            <span class="status-badge badge-approved">✅ รับข้อมูลสำเร็จ</span>
          </div>

          <!-- แสดงผลข้อมูลที่ผู้ใช้ส่งมา โดยป้องกัน XSS ด้วย escapeHtml() -->
          <div class="summary-card">
            <?php foreach ($result['displayFields'] as $item): ?>
              <div class="summary-row">
                <span class="label"><?= escapeHtml($item['label']) ?>:</span>
                <span class="value whitespace-pre-line"><?= escapeHtml($item['value']) ?></span>
              </div>
            <?php endforeach; ?>
            <div class="summary-row">
              <span class="label">วัน-เวลาที่ Server รับข้อมูล:</span>
              <span class="value"><?= escapeHtml(date('d/m/Y H:i:s')) ?></span>
            </div>
          </div>

          <!-- ข้อความชี้แจงชัดเจนว่ายังไม่ได้บันทึกลงฐานข้อมูลจริง -->
          <div class="prototype-notice-box my-3">
            <div class="prototype-badge">⚠️ หมายเหตุ: ยังไม่มีการบันทึกข้อมูลลงฐานข้อมูลจริง</div>
            <div class="text-xs text-muted mt-1 leading-relaxed">
              หน้านี้เป็นการรับและตรวจสอบข้อมูลผ่านตัวแปร <code>$_POST</code> ด้วย Vanilla PHP เท่านั้น
              <strong>ข้อมูลไม่ได้ถูกบันทึกลง MySQL หรือไฟล์ถาวรแต่อย่างใด</strong> (เมื่อรีเฟรชหรือกลับหน้าหลัก ข้อมูลนี้จะไม่ถูกเก็บไว้)
            </div>
          </div>

          <div class="summary-actions mt-3">
            <a href="<?= escapeHtml($returnUrl) ?>" class="btn btn-secondary">⬅️ กลับหน้าฟอร์มเดิม</a>
            <a href="index.html" class="btn btn-primary">🏠 กลับหน้าแรก</a>
          </div>
        </div>
      <?php endif; ?>
    </main>
  </div>

</body>
</html>
