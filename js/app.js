/**
 * app.js
 * จัดการตรรกะการทำงานหลักของระบบ (Main Controller)
 * - การส่งฟอร์มและตรวจสอบ
 * - การจัดการข้อมูลจำลอง (Mock Data Operations)
 * - การจำลองสแกน QR Code และสร้าง QR Code เวกเตอร์ SVG
 * - การแจ้งเตือนที่ชัดเจนว่า "ไม่มีการบันทึกข้อมูลจริงสู่ฐานข้อมูล เนื่องจากยังไม่มี Backend"
 */

const App = {
  // ข้อมูลแบบฟอร์มสมัครที่กำลังกรอกชั่วคราว
  currentDraftApplication: null,

  init() {
    // กำหนดค่าเริ่มต้นให้กับ Dropdown ชมรม
    this.populateClubDropdowns();

    // ผูก Event Listener ฟอร์มต่าง ๆ
    this.bindFormEvents();

    // แสดงผลข้อมูลเริ่มต้น
    this.renderNewsAndEvents();
    this.renderApplicationStatus();
    this.renderDigitalCard();
    this.renderOfficerDashboard();
    this.renderOfficerApplications();
    this.renderOfficerMembers();
    this.renderOfficerReports();
    this.renderOfficerEventQR();

    // แสดงแถบแจ้งเตือน Prototype ด้านบน
    this.showMockBanner("ระบบนี้เป็น Frontend Prototype เพื่อการสาธิต UI/UX ยังไม่มีการเชื่อมต่อกับ Backend หรือฐานข้อมูลจริง");
  },

  /**
   * สร้าง Dropdown ชมรมในฟอร์มต่าง ๆ
   */
  populateClubDropdowns() {
    const selects = [
      document.getElementById("apply-club"),
      document.getElementById("officer-filter-club"),
      document.getElementById("member-filter-club"),
      document.getElementById("report-filter-club")
    ];

    selects.forEach((sel) => {
      if (!sel) return;
      const isFilter = sel.id.includes("filter");
      let html = isFilter ? '<option value="all">ทุกชมรม</option>' : '<option value="">-- กรุณาเลือกชมรม --</option>';
      MockDatabase.clubs.forEach((c) => {
        html += `<option value="${c.id}">${c.name}</option>`;
      });
      sel.innerHTML = html;
    });

    // Dropdown กิจกรรมสำหรับหน้าจัดการ QR Code ของเจ้าหน้าที่
    const eventSelect = document.getElementById("officer-event-select");
    if (eventSelect) {
      let html = "";
      MockDatabase.newsAndEvents
        .filter((item) => item.type === "event")
        .forEach((evt) => {
          html += `<option value="${evt.id}">${evt.title} (${evt.eventCode})</option>`;
        });
      eventSelect.innerHTML = html;
    }
  },

  /**
   * ผูก Event ฟอร์มและการคลิกปุ่มสำคัญ
   */
  bindFormEvents() {
    // 1. ฟอร์มเข้าสู่ระบบ (Login) -> ตรวจสอบฝั่ง Client แล้วส่งข้อมูลต่อไปยัง process_form.php
    const loginForm = document.getElementById("form-login");
    if (loginForm) {
      loginForm.addEventListener("submit", (e) => {
        const usernameInput = document.getElementById("login-username");
        const passwordInput = document.getElementById("login-password");

        const userErr = FormValidator.rules.required(usernameInput.value);
        const passErr = FormValidator.rules.required(passwordInput.value);

        FormValidator.setError(usernameInput, userErr);
        FormValidator.setError(passwordInput, passErr);

        if (userErr || passErr) {
          e.preventDefault();
        }
      });
    }

    // 2. ฟอร์มสมัครบัญชี (Register) -> ตรวจสอบฝั่ง Client แล้วส่งข้อมูลต่อไปยัง process_form.php
    const registerForm = document.getElementById("form-register");
    if (registerForm) {
      registerForm.addEventListener("submit", (e) => {
        const nameInput = document.getElementById("reg-name");
        const studentIdInput = document.getElementById("reg-student-id");
        const contactInput = document.getElementById("reg-contact");
        const passInput = document.getElementById("reg-password");
        const confirmPassInput = document.getElementById("reg-confirm-password");

        const nameErr = FormValidator.rules.required(nameInput.value);
        const studentErr = FormValidator.rules.studentId(studentIdInput.value);
        const contactErr = FormValidator.rules.contactChannel(contactInput.value);
        const passErr = FormValidator.rules.password(passInput.value);
        const confirmErr = FormValidator.rules.confirmPassword(confirmPassInput.value, passInput.value);

        FormValidator.setError(nameInput, nameErr);
        FormValidator.setError(studentIdInput, studentErr);
        FormValidator.setError(contactInput, contactErr);
        FormValidator.setError(passInput, passErr);
        FormValidator.setError(confirmPassInput, confirmErr);

        if (nameErr || studentErr || contactErr || passErr || confirmErr) {
          e.preventDefault();
        }
      });
    }

    // 3. ฟอร์มสมัครสมาชิกชมรม ขั้นตอนที่ 1 (Application Step 1)
    const applyStep1Form = document.getElementById("form-apply-step1");
    if (applyStep1Form) {
      applyStep1Form.addEventListener("submit", (e) => {
        e.preventDefault();
        const nameInput = document.getElementById("apply-fullname");
        const studentIdInput = document.getElementById("apply-studentid");
        const contactInput = document.getElementById("apply-contact");
        const clubInput = document.getElementById("apply-club");

        const nameErr = FormValidator.rules.required(nameInput.value);
        const studentErr = FormValidator.rules.studentId(studentIdInput.value);
        const contactErr = FormValidator.rules.contactChannel(contactInput.value);
        const clubErr = FormValidator.rules.clubSelect(clubInput.value);

        FormValidator.setError(nameInput, nameErr);
        FormValidator.setError(studentIdInput, studentErr);
        FormValidator.setError(contactInput, contactErr);
        FormValidator.setError(clubInput, clubErr);

        if (!nameErr && !studentErr && !contactErr && !clubErr) {
          const selectedClub = MockDatabase.clubs.find((c) => c.id === clubInput.value);
          this.currentDraftApplication = {
            fullName: nameInput.value.trim(),
            studentId: studentIdInput.value.trim(),
            contact: contactInput.value.trim(),
            clubId: clubInput.value,
            clubName: selectedClub ? selectedClub.name : clubInput.value
          };

          // ส่งข้อมูลไปยังหน้าตรวจสอบ (Step 2)
          this.renderApplicationStep2(this.currentDraftApplication);
          Navigation.navigateTo("view-apply-step2");
        }
      });
    }

    // 4. ปุ่มย้อนกลับไปแก้ไขในขั้นตอนที่ 2
    const btnBackToStep1 = document.getElementById("btn-back-to-step1");
    if (btnBackToStep1) {
      btnBackToStep1.addEventListener("click", () => {
        Navigation.navigateTo("view-apply-step1");
      });
    }

    // 5. ฟอร์มยืนยันและส่งใบสมัครในขั้นตอนที่ 2 -> ส่ง HTTP POST ไปยัง process_form.php
    const formApplyConfirm = document.getElementById("form-apply-confirm");
    if (formApplyConfirm) {
      formApplyConfirm.addEventListener("submit", (e) => {
        if (!this.currentDraftApplication) {
          e.preventDefault();
          Navigation.navigateTo("view-apply-step1");
        }
      });
    }

    // 6. การค้นหาและกรองข่าวสาร
    const newsSearchInput = document.getElementById("news-search-input");
    if (newsSearchInput) {
      newsSearchInput.addEventListener("input", () => {
        this.renderNewsAndEvents();
      });
    }

    const newsFilterTabs = document.querySelectorAll(".filter-chip[data-news-filter]");
    newsFilterTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        newsFilterTabs.forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        this.renderNewsAndEvents();
      });
    });

    // 7. การจำลองสแกน QR Code เช็กชื่อ (Member)
    const btnSimulateScan = document.getElementById("btn-simulate-scan");
    if (btnSimulateScan) {
      btnSimulateScan.addEventListener("click", () => {
        this.simulateQRScan();
      });
    }

    const formManualCheckin = document.getElementById("form-manual-checkin");
    if (formManualCheckin) {
      formManualCheckin.addEventListener("submit", (e) => {
        const codeInput = document.getElementById("manual-event-code");
        if (!codeInput.value.trim()) {
          e.preventDefault();
          FormValidator.setError(codeInput, "กรุณากรอกรหัสกิจกรรม");
          return;
        }
        FormValidator.setError(codeInput, null);
        codeInput.value = codeInput.value.trim().toUpperCase();
      });
    }

    // 8. การกรองใบสมัครของเจ้าหน้าที่
    const officerSearch = document.getElementById("officer-search-app");
    const officerStatus = document.getElementById("officer-filter-status");
    const officerClub = document.getElementById("officer-filter-club");
    [officerSearch, officerStatus, officerClub].forEach((el) => {
      if (el) {
        el.addEventListener("input", () => this.renderOfficerApplications());
        el.addEventListener("change", () => this.renderOfficerApplications());
      }
    });

    // 9. การกรองสมาชิกของเจ้าหน้าที่
    const memberSearch = document.getElementById("member-search-input");
    const memberClub = document.getElementById("member-filter-club");
    [memberSearch, memberClub].forEach((el) => {
      if (el) {
        el.addEventListener("input", () => this.renderOfficerMembers());
        el.addEventListener("change", () => this.renderOfficerMembers());
      }
    });

    // 10. ฟอร์มสร้างประกาศข่าวสาร/กิจกรรมของเจ้าหน้าที่ -> ส่งต่อไปยัง process_form.php
    const formCreateNews = document.getElementById("form-create-news");
    if (formCreateNews) {
      formCreateNews.addEventListener("submit", (e) => {
        const titleInput = document.getElementById("news-title");
        const contentInput = document.getElementById("news-content");

        const titleErr = FormValidator.rules.required(titleInput.value);
        const contentErr = FormValidator.rules.required(contentInput.value);

        FormValidator.setError(titleInput, titleErr);
        FormValidator.setError(contentInput, contentErr);

        if (titleErr || contentErr) {
          e.preventDefault();
        }
      });
    }

    // 11. จัดการ QR Code กิจกรรมของเจ้าหน้าที่
    const officerEventSelect = document.getElementById("officer-event-select");
    if (officerEventSelect) {
      officerEventSelect.addEventListener("change", () => {
        this.renderOfficerEventQR();
      });
    }

    const btnToggleEventCheckin = document.getElementById("btn-toggle-event-checkin");
    if (btnToggleEventCheckin) {
      btnToggleEventCheckin.addEventListener("click", () => {
        const eventId = officerEventSelect.value;
        const target = MockDatabase.newsAndEvents.find((x) => x.id === eventId);
        if (target) {
          target.isCheckInOpen = !target.isCheckInOpen;
          this.renderOfficerEventQR();
          this.showMockBanner(`เปลี่ยนสถานะกิจกรรมเป็น: ${target.isCheckInOpen ? "เปิดรับเช็กชื่อ" : "ปิดการเช็กชื่อ"} (จำลอง)`);
        }
      });
    }
  },

  /**
   * แสดงหน้าสรุปข้อมูล Step 2 ก่อนกดยืนยัน
   */
  renderApplicationStep2(data) {
    const summaryContainer = document.getElementById("apply-step2-summary");
    if (!summaryContainer) return;

    // ป้อนค่าลง hidden inputs ในฟอร์ม Step 2 เพื่อส่งต่อไปยัง process_form.php
    const setVal = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.value = val || "";
    };
    setVal("confirm-fullname", data.fullName);
    setVal("confirm-studentid", data.studentId);
    setVal("confirm-contact", data.contact);
    setVal("confirm-clubid", data.clubId);

    summaryContainer.innerHTML = `
      <div class="summary-card">
        <div class="summary-row">
          <span class="label">ชื่อ-นามสกุล:</span>
          <span class="value font-medium">${this.escapeHtml(data.fullName)}</span>
        </div>
        <div class="summary-row">
          <span class="label">รหัสนักเรียน/นักศึกษา:</span>
          <span class="value">${this.escapeHtml(data.studentId)}</span>
        </div>
        <div class="summary-row">
          <span class="label">ช่องทางติดต่อ:</span>
          <span class="value">${this.escapeHtml(data.contact)}</span>
        </div>
        <div class="summary-row">
          <span class="label">ชมรมที่สมัคร:</span>
          <span class="value highlight-text font-medium">${this.escapeHtml(data.clubName)}</span>
        </div>
      </div>
    `;
  },

  /**
   * แสดงผลหน้าติดตามสถานะใบสมัคร (FR-04, Wireframe 4.6)
   */
  renderApplicationStatus(targetApp = null) {
    const container = document.getElementById("status-container");
    if (!container) return;

    const app = targetApp || MockDatabase.applications.find((a) => a.id === MockDatabase.currentUser.applicationId) || MockDatabase.applications[0];
    if (!app) {
      container.innerHTML = `<div class="empty-state">ไม่พบข้อมูลใบสมัคร</div>`;
      return;
    }

    let statusBadgeClass = "badge-pending";
    if (app.status === "approved") statusBadgeClass = "badge-approved";
    if (app.status === "rejected") statusBadgeClass = "badge-rejected";

    let timelineHtml = "";
    app.timeline.forEach((step, index) => {
      const isDone = step.done;
      timelineHtml += `
        <div class="timeline-item ${isDone ? "completed" : "pending"}">
          <div class="timeline-marker">${isDone ? "✓" : index + 1}</div>
          <div class="timeline-content">
            <div class="timeline-title">${step.title}</div>
            <div class="timeline-time">${step.time}</div>
          </div>
        </div>
      `;
    });

    container.innerHTML = `
      <div class="card status-card">
        <div class="status-header">
          <div>
            <div class="text-sm text-muted">เลขที่ใบสมัคร</div>
            <div class="font-bold text-lg">${app.id}</div>
          </div>
          <div class="status-badge ${statusBadgeClass}">${app.statusText}</div>
        </div>

        <div class="status-detail-group">
          <div class="detail-item">
            <span class="label">ชมรมที่สมัคร:</span>
            <span class="value font-medium">${app.clubName}</span>
          </div>
          <div class="detail-item">
            <span class="label">ชื่อผู้สมัคร:</span>
            <span class="value">${app.fullName} (${app.studentId})</span>
          </div>
          <div class="detail-item">
            <span class="label">วันที่ส่งใบสมัคร:</span>
            <span class="value">${app.submittedAt}</span>
          </div>
        </div>

        <h4 class="section-subtitle">ลำดับขั้นตอนการพิจารณา</h4>
        <div class="timeline-stepper">
          ${timelineHtml}
        </div>

        <div class="officer-notes-box">
          <div class="note-title">หมายเหตุจากเจ้าหน้าที่:</div>
          <div class="note-content">${app.notes ? this.escapeHtml(app.notes) : "อยู่ระหว่างการพิจารณาตรวจสอบข้อมูล"}</div>
        </div>

        <!-- แถบสลับดูสถานะอื่นเพื่อการทดสอบ UI สะดวกขึ้น -->
        <div class="demo-status-switcher">
          <span class="demo-label">🧪 ทดลองดูสถานะตัวอย่างอื่น:</span>
          <div class="demo-buttons">
            <button type="button" class="btn btn-xs btn-outline" onclick="App.previewStatusSample('pending')">ตัวอย่าง: รอตรวจสอบ</button>
            <button type="button" class="btn btn-xs btn-outline" onclick="App.previewStatusSample('approved')">ตัวอย่าง: อนุมัติแล้ว</button>
            <button type="button" class="btn btn-xs btn-outline" onclick="App.previewStatusSample('rejected')">ตัวอย่าง: ไม่อนุมัติ</button>
          </div>
        </div>
      </div>
    `;
  },

  previewStatusSample(statusType) {
    const sample = MockDatabase.applications.find((a) => a.status === statusType);
    if (sample) {
      this.renderApplicationStatus(sample);
      this.showMockBanner(`แสดงตัวอย่างหน้าจอสถานะ: "${sample.statusText}"`);
    }
  },

  /**
   * แสดงข่าวสารและกิจกรรม (FR-08, Wireframe 4.7)
   */
  renderNewsAndEvents() {
    const listContainer = document.getElementById("news-list-container");
    if (!listContainer) return;

    const searchVal = (document.getElementById("news-search-input")?.value || "").toLowerCase().trim();
    const activeFilter = document.querySelector(".filter-chip[data-news-filter].active")?.getAttribute("data-news-filter") || "all";

    const filtered = MockDatabase.newsAndEvents.filter((item) => {
      const matchType = activeFilter === "all" || item.type === activeFilter;
      const matchSearch = item.title.toLowerCase().includes(searchVal) || item.summary.toLowerCase().includes(searchVal);
      return matchType && matchSearch;
    });

    if (filtered.length === 0) {
      listContainer.innerHTML = `<div class="empty-state">ไม่พบข่าวสารหรือกิจกรรมที่ค้นหา</div>`;
      return;
    }

    let html = "";
    filtered.forEach((item) => {
      const isEvent = item.type === "event";
      html += `
        <div class="card news-card">
          <div class="news-card-badge ${isEvent ? "badge-event" : "badge-news"}">
            ${item.typeName}
          </div>
          <h3 class="news-card-title">${this.escapeHtml(item.title)}</h3>
          <p class="news-card-summary">${this.escapeHtml(item.summary)}</p>
          <div class="news-card-meta">
            <span>📅 ${item.date} ${item.time ? "• ⏰ " + item.time : ""}</span>
            ${isEvent ? `<span>📍 ${this.escapeHtml(item.location)}</span>` : ""}
          </div>
          <div class="news-card-actions">
            <button type="button" class="btn btn-sm btn-outline" onclick="App.openNewsDetailModal('${item.id}')">อ่านรายละเอียด</button>
            ${isEvent && item.isCheckInOpen ? `<button type="button" class="btn btn-sm btn-primary" onclick="App.goToEventCheckin('${item.eventCode}')">สแกนเช็กชื่อ</button>` : ""}
          </div>
        </div>
      `;
    });

    listContainer.innerHTML = html;
  },

  openNewsDetailModal(itemId) {
    const item = MockDatabase.newsAndEvents.find((x) => x.id === itemId);
    if (!item) return;

    const modalBody = `
      <div class="news-modal-detail">
        <span class="badge ${item.type === "event" ? "badge-event" : "badge-news"}">${item.typeName}</span>
        <h3 class="text-xl font-bold mt-2">${this.escapeHtml(item.title)}</h3>
        <div class="meta-box my-3">
          <div><strong>วันที่:</strong> ${item.date}</div>
          ${item.time ? `<div><strong>เวลา:</strong> ${item.time}</div>` : ""}
          ${item.location ? `<div><strong>สถานที่:</strong> ${item.location}</div>` : ""}
          ${item.eventCode ? `<div><strong>รหัสกิจกรรม:</strong> <span class="highlight-text font-bold">${item.eventCode}</span></div>` : ""}
        </div>
        <div class="content-box leading-relaxed">${this.escapeHtml(item.content)}</div>
        <div class="text-xs text-muted mt-4">ประกาศโดย: ${item.author}</div>
      </div>
    `;

    this.showCustomModal(item.title, modalBody);
  },

  goToEventCheckin(eventCode) {
    Navigation.navigateTo("view-qr-checkin");
    const manualInput = document.getElementById("manual-event-code");
    if (manualInput && eventCode) {
      manualInput.value = eventCode;
    }
  },

  /**
   * จำลองการเปิดกล้องสแกน QR Code เช็กชื่อ
   */
  simulateQRScan() {
    const scannerOverlay = document.getElementById("qr-scanner-sim");
    if (!scannerOverlay) return;

    scannerOverlay.classList.add("scanning");
    const scanStatusText = document.getElementById("scan-status-text");
    if (scanStatusText) scanStatusText.textContent = "กำลังค้นหา QR Code กิจกรรม...";

    setTimeout(() => {
      scannerOverlay.classList.remove("scanning");
      // เลือกกิจกรรมแรกที่เปิดเช็กชื่ออยู่
      const activeEvent = MockDatabase.newsAndEvents.find((e) => e.type === "event" && e.isCheckInOpen);
      if (activeEvent) {
        this.processEventCheckin(activeEvent.eventCode);
      } else {
        alert("ไม่พบกิจกรรมที่เปิดรับเช็กชื่ออยู่ในขณะนี้");
      }
    }, 1200);
  },

  /**
   * ดำเนินการเช็กชื่อตามรหัสกิจกรรม (FR-09 & NFR-06 ป้องกันการเช็กชื่อซ้ำ)
   */
  processEventCheckin(eventCode) {
    const event = MockDatabase.newsAndEvents.find((e) => e.eventCode === eventCode);
    if (!event) {
      this.showCustomModal("ผลการเช็กชื่อ", `❌ ไม่พบกิจกรรมที่มีรหัส "${eventCode}" กรุณาตรวจสอบรหัสอีกครั้ง`);
      return;
    }

    if (!event.isCheckInOpen) {
      this.showCustomModal("ผลการเช็กชื่อ", `⚠️ กิจกรรม "${event.title}" ปิดรับการเช็กชื่อแล้ว`);
      return;
    }

    const currentStudentId = MockDatabase.currentUser.studentId;

    // NFR-06: ตรวจสอบการเช็กชื่อซ้ำในกิจกรรมเดียวกัน
    const alreadyChecked = MockDatabase.attendances.some(
      (att) => att.eventCode === eventCode && att.studentId === currentStudentId
    );

    if (alreadyChecked) {
      this.showCustomModal(
        "แจ้งเตือนการเช็กชื่อซ้ำ",
        `⚠️ คุณ (${MockDatabase.currentUser.fullName}) ได้เช็กชื่อเข้าร่วมกิจกรรม "${event.title}" ไปแล้ว ไม่สามารถบันทึกซ้ำได้ตามเกณฑ์ NFR-06`
      );
      return;
    }

    // จำลองการบันทึกสำเร็จ
    this.showPrototypeNoticeModal(
      "จำลองการบันทึกการเข้าร่วมกิจกรรม (Frontend Prototype)",
      `🎉 สแกนรหัส "${eventCode}" ถูกต้อง!\n\n` +
      `กิจกรรม: ${event.title}\n` +
      `ผู้เข้าร่วม: ${MockDatabase.currentUser.fullName} (${currentStudentId})\n\n` +
      `⚠️ หมายเหตุ: การเช็กชื่อนี้เป็นการจำลองสถานะบนหน่วยความจำฝั่งไคลเอนต์ (Mock Attendance Record) เพื่อทดสอบตาม FR-09 เท่านั้น ยังไม่มีการบันทึกฐานข้อมูลจริง`,
      () => {
        MockDatabase.attendances.push({
          eventId: event.id,
          eventCode: event.eventCode,
          studentId: currentStudentId,
          fullName: MockDatabase.currentUser.fullName,
          checkedInAt: new Date().toLocaleTimeString("th-TH")
        });

        event.attendeesCount = (event.attendeesCount || 0) + 1;

        // อัปเดตสถานะบนหน้าจอ
        const checkinResultBox = document.getElementById("checkin-result-box");
        if (checkinResultBox) {
          checkinResultBox.className = "checkin-result-box success";
          checkinResultBox.innerHTML = `
            <div class="result-icon">✅</div>
            <div class="result-text">
              <strong>บันทึกการเข้าร่วมแล้ว (ข้อมูลจำลอง)</strong>
              <div class="text-sm text-muted">${event.title} • เมื่อสักครู่</div>
            </div>
          `;
        }

        this.renderOfficerEventQR();
      }
    );
  },

  /**
   * แสดงบัตรสมาชิกดิจิทัล (FR-10, Wireframe 4.9)
   */
  renderDigitalCard() {
    const cardContainer = document.getElementById("digital-card-container");
    if (!cardContainer) return;

    const user = MockDatabase.currentUser;
    const qrSvg = this.generateQRCodeSVG(`MEMBER:${user.memberCode}|ID:${user.studentId}|CLUB:${user.clubId}`);

    cardContainer.innerHTML = `
      <div class="digital-membership-card">
        <div class="flex-between">
          <div class="card-chip-badge">
            <span class="hero-tag-dot"></span> [ 🕹️ 8-BIT VIP PASS ]
          </div>
          <div class="text-xs font-bold" style="color: var(--pixel-cyan); letter-spacing: 0.5px; font-family: var(--font-pixel);">[ ACTIVE LVL.MAX ]</div>
        </div>

        <div class="card-institution">ระบบสมาชิกชมรมสถานศึกษา (Pixel Cyber Campus)</div>

        <!-- ชิปการ์ดอัจฉริยะแบบพิกเซลทองคำ (Pixel Gold Microchip) -->
        <div class="pixel-gold-chip" aria-hidden="true"></div>
        
        <div class="card-body-content">
          <div class="card-avatar-box">
            <div class="avatar-placeholder">🎓</div>
          </div>
          <div class="card-user-info">
            <h3 class="card-fullname">${this.escapeHtml(user.fullName)}</h3>
            <div class="card-row"><span class="card-label">รหัสนักศึกษา:</span> <span class="card-val">${user.studentId}</span></div>
            <div class="card-row"><span class="card-label">รหัสสมาชิก:</span> <span class="card-val highlight-val">${user.memberCode}</span></div>
            <div class="card-row"><span class="card-label">สังกัดชมรม:</span> <span class="card-val font-medium">${user.clubName}</span></div>
          </div>
        </div>

        <div class="card-qr-section">
          <div class="qr-box">
            ${qrSvg}
          </div>
          <div class="qr-caption">[ QR CODE ยืนยันสถานะสมาชิกพิกเซล ]</div>
        </div>

        <div class="card-footer-note">
          <span>🔒 SECURE ID • VERIFIED</span>
          <span>ปีการศึกษา 2569</span>
        </div>
      </div>
    `;
  },

  /**
   * หน้าแดชบอร์ดเจ้าหน้าที่ (FR-07, Wireframe 4.10)
   */
  renderOfficerDashboard() {
    const totalApps = MockDatabase.applications.length;
    const pendingApps = MockDatabase.applications.filter((a) => a.status === "pending").length;
    const totalMembers = MockDatabase.members.length;

    const statTotalEl = document.getElementById("stat-total-apps");
    const statPendingEl = document.getElementById("stat-pending-apps");
    const statMemberEl = document.getElementById("stat-total-members");

    if (statTotalEl) statTotalEl.textContent = totalApps;
    if (statPendingEl) statPendingEl.textContent = pendingApps;
    if (statMemberEl) statMemberEl.textContent = totalMembers;
  },

  /**
   * หน้าจัดการใบสมัครของเจ้าหน้าที่ (FR-05, Wireframe 4.11 & 4.12)
   */
  renderOfficerApplications() {
    const container = document.getElementById("officer-apps-list");
    if (!container) return;

    const search = (document.getElementById("officer-search-app")?.value || "").toLowerCase().trim();
    const statusFilter = document.getElementById("officer-filter-status")?.value || "all";
    const clubFilter = document.getElementById("officer-filter-club")?.value || "all";

    const filtered = MockDatabase.applications.filter((a) => {
      const matchSearch = a.fullName.toLowerCase().includes(search) || a.studentId.includes(search) || a.id.toLowerCase().includes(search);
      const matchStatus = statusFilter === "all" || a.status === statusFilter;
      const matchClub = clubFilter === "all" || a.clubId === clubFilter;
      return matchSearch && matchStatus && matchClub;
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">ไม่พบรายการใบสมัครตามเงื่อนไขที่เลือก</div>`;
      return;
    }

    let html = "";
    filtered.forEach((app) => {
      let badgeClass = "badge-pending";
      if (app.status === "approved") badgeClass = "badge-approved";
      if (app.status === "rejected") badgeClass = "badge-rejected";

      html += `
        <div class="card app-item-card">
          <div class="app-item-main">
            <div class="flex-between">
              <span class="text-xs text-muted font-bold">${app.id}</span>
              <span class="status-badge ${badgeClass}">${app.statusText}</span>
            </div>
            <h4 class="font-bold text-base mt-1">${this.escapeHtml(app.fullName)}</h4>
            <div class="text-sm text-muted">รหัส: ${app.studentId} • ชมรม: ${app.clubName}</div>
            <div class="text-xs text-muted mt-1">ยื่นเมื่อ: ${app.submittedAt}</div>
          </div>
          <div class="app-item-actions">
            <button type="button" class="btn btn-sm btn-outline" onclick="App.openOfficerReviewModal('${app.id}')">ดูรายละเอียด / พิจารณา</button>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  /**
   * เปิด Modal พิจารณาใบสมัคร (Wireframe 4.12)
   */
  openOfficerReviewModal(appId) {
    const app = MockDatabase.applications.find((a) => a.id === appId);
    if (!app) return;

    const modalBody = `
      <div class="officer-review-form">
        <div class="detail-grid">
          <div><label class="text-muted text-xs">เลขที่ใบสมัคร</label><div class="font-bold">${app.id}</div></div>
          <div><label class="text-muted text-xs">สถานะปัจจุบัน</label><div><span class="status-badge ${app.status === "approved" ? "badge-approved" : app.status === "rejected" ? "badge-rejected" : "badge-pending"}">${app.statusText}</span></div></div>
          <div><label class="text-muted text-xs">ชื่อ-นามสกุล</label><div class="font-medium">${this.escapeHtml(app.fullName)}</div></div>
          <div><label class="text-muted text-xs">รหัสนักเรียน/นักศึกษา</label><div>${app.studentId}</div></div>
          <div><label class="text-muted text-xs">ช่องทางติดต่อ</label><div>${app.email || app.phone}</div></div>
          <div><label class="text-muted text-xs">ชมรมที่สมัคร</label><div class="highlight-text font-bold">${app.clubName}</div></div>
        </div>

        <div class="form-group mt-4">
          <label for="officer-note-input" class="form-label">หมายเหตุการพิจารณา (ระบุเหตุผลหรือข้อแนะนำ):</label>
          <textarea id="officer-note-input" class="form-control" rows="3" placeholder="ระบุเหตุผลในการอนุมัติหรือไม่อนุมัติ...">${this.escapeHtml(app.notes || "")}</textarea>
        </div>

        <div class="modal-action-buttons">
          <button type="button" class="btn btn-danger" onclick="App.updateApplicationStatus('${app.id}', 'rejected')">❌ ไม่อนุมัติ</button>
          <button type="button" class="btn btn-success" onclick="App.updateApplicationStatus('${app.id}', 'approved')">✅ อนุมัติใบสมัคร</button>
        </div>
      </div>
    `;

    this.showCustomModal(`พิจารณาใบสมัคร: ${app.fullName}`, modalBody);
  },

  /**
   * บันทึกผลการพิจารณาใบสมัครของเจ้าหน้าที่ (จำลอง Mock Data พร้อมแจ้งเตือนตามข้อกำหนด)
   */
  updateApplicationStatus(appId, newStatus) {
    const app = MockDatabase.applications.find((a) => a.id === appId);
    if (!app) return;

    const noteInput = document.getElementById("officer-note-input");
    const notes = noteInput ? noteInput.value.trim() : "";

    const actionText = newStatus === "approved" ? "อนุมัติ" : "ไม่อนุมัติ";

    this.showPrototypeNoticeModal(
      `จำลองการเปลี่ยนสถานะเป็น "${actionText}" (Frontend Prototype)`,
      `ระบบจำลองการปรับปรุงสถานะใบสมัครของ "${app.fullName}" เรียบร้อยแล้ว\n\n` +
      `• สถานะใหม่: ${actionText}\n` +
      `• หมายเหตุ: ${notes || "(ไม่มี)"}\n\n` +
      `⚠️ ย้ำข้อชี้แจง: ข้อมูลนี้อัปเดตเฉพาะในหน่วยความจำทดสอบของเบราว์เซอร์เท่านั้น ไม่มีการเขียนบันทึกไปยังเซิร์ฟเวอร์จริงเนื่องจากยังไม่มี Backend`,
      () => {
        app.status = newStatus;
        app.statusText = newStatus === "approved" ? "อนุมัติแล้ว" : "ไม่อนุมัติ";
        app.notes = notes;

        // ปรับปรุง Timeline
        if (newStatus === "approved") {
          app.timeline[1].done = true;
          app.timeline[1].time = "ตรวจสอบผ่านเรียบร้อย";
          app.timeline[2].done = true;
          app.timeline[2].title = "อนุมัติการสมัครสมาชิก";
          app.timeline[2].time = new Date().toLocaleDateString("th-TH") + " (จำลอง)";

          // ถ้าอนุมัติ ให้เพิ่มเข้าเป็นสมาชิกจำลอง (FR-06)
          const isMemberExist = MockDatabase.members.some((m) => m.studentId === app.studentId);
          if (!isMemberExist) {
            MockDatabase.members.push({
              id: "MEM-" + Date.now().toString().slice(-4),
              memberCode: `MEM-2569-${app.studentId.slice(-4)}`,
              fullName: app.fullName,
              studentId: app.studentId,
              clubId: app.clubId,
              clubName: app.clubName,
              email: app.email,
              phone: app.phone,
              joinDate: new Date().toLocaleDateString("th-TH"),
              status: "ปกติ",
              role: "สมาชิกทั่วไป"
            });
          }
        } else {
          app.timeline[1].done = true;
          app.timeline[1].time = "ตรวจสอบเรียบร้อย";
          app.timeline[2].done = true;
          app.timeline[2].title = "ไม่อนุมัติการสมัคร";
          app.timeline[2].time = new Date().toLocaleDateString("th-TH") + " (จำลอง)";
        }

        this.closeCustomModal();
        this.renderOfficerApplications();
        this.renderOfficerMembers();
        this.renderOfficerDashboard();
        this.renderOfficerReports();
        this.renderApplicationStatus();
      }
    );
  },

  /**
   * หน้าจัดการสมาชิก (FR-06, Wireframe 4.13)
   */
  renderOfficerMembers() {
    const container = document.getElementById("officer-members-list");
    if (!container) return;

    const search = (document.getElementById("member-search-input")?.value || "").toLowerCase().trim();
    const clubFilter = document.getElementById("member-filter-club")?.value || "all";

    const filtered = MockDatabase.members.filter((m) => {
      const matchSearch = m.fullName.toLowerCase().includes(search) || m.studentId.includes(search) || m.memberCode.toLowerCase().includes(search);
      const matchClub = clubFilter === "all" || m.clubId === clubFilter;
      return matchSearch && matchClub;
    });

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty-state">ไม่พบรายชื่อสมาชิกตามเงื่อนไขที่เลือก</div>`;
      return;
    }

    let html = "";
    filtered.forEach((m) => {
      html += `
        <div class="card member-item-card">
          <div class="member-info-col">
            <h4 class="font-bold text-base">${this.escapeHtml(m.fullName)}</h4>
            <div class="text-sm text-muted">รหัสสมาชิก: <span class="highlight-text font-medium">${m.memberCode}</span> (รหัสนักศึกษา: ${m.studentId})</div>
            <div class="text-xs text-muted">ชมรม: ${m.clubName} • สิทธิ์: ${m.role}</div>
          </div>
          <div class="member-actions-col">
            <button type="button" class="btn btn-xs btn-outline" onclick="App.openMemberDetailModal('${m.id}')">ดูข้อมูล</button>
            <button type="button" class="btn btn-xs btn-secondary" onclick="App.openMemberEditModal('${m.id}')">แก้ไข</button>
          </div>
        </div>
      `;
    });

    container.innerHTML = html;
  },

  openMemberDetailModal(memberId) {
    const m = MockDatabase.members.find((x) => x.id === memberId);
    if (!m) return;

    const modalBody = `
      <div class="detail-grid">
        <div><label class="text-muted text-xs">รหัสสมาชิก</label><div class="font-bold highlight-text">${m.memberCode}</div></div>
        <div><label class="text-muted text-xs">ชื่อ-นามสกุล</label><div class="font-medium">${this.escapeHtml(m.fullName)}</div></div>
        <div><label class="text-muted text-xs">รหัสนักศึกษา</label><div>${m.studentId}</div></div>
        <div><label class="text-muted text-xs">ชมรม</label><div>${m.clubName}</div></div>
        <div><label class="text-muted text-xs">บทบาท</label><div>${m.role}</div></div>
        <div><label class="text-muted text-xs">อีเมล</label><div>${m.email || "-"}</div></div>
        <div><label class="text-muted text-xs">เบอร์โทรศัพท์</label><div>${m.phone || "-"}</div></div>
        <div><label class="text-muted text-xs">วันที่เข้าเป็นสมาชิก</label><div>${m.joinDate}</div></div>
      </div>
    `;
    this.showCustomModal(`ข้อมูลสมาชิก: ${m.fullName}`, modalBody);
  },

  openMemberEditModal(memberId) {
    const m = MockDatabase.members.find((x) => x.id === memberId);
    if (!m) return;

    const modalBody = `
      <form id="form-edit-member" action="process_form.php" method="POST">
        <input type="hidden" name="form_type" value="edit_member">
        <input type="hidden" name="member_id" value="${this.escapeHtml(m.id)}">
        <div class="form-group">
          <label class="form-label">ชื่อ-นามสกุล:</label>
          <input type="text" id="edit-member-name" name="member_name" class="form-control" value="${this.escapeHtml(m.fullName)}" required>
        </div>
        <div class="form-group">
          <label class="form-label">บทบาทในชมรม:</label>
          <input type="text" id="edit-member-role" name="member_role" class="form-control" value="${this.escapeHtml(m.role)}" required>
        </div>
        <div class="form-group">
          <label class="form-label">เบอร์โทรศัพท์:</label>
          <input type="text" id="edit-member-phone" name="member_phone" class="form-control" value="${this.escapeHtml(m.phone || "")}">
        </div>
        <div class="modal-action-buttons">
          <button type="button" class="btn btn-outline" onclick="App.closeCustomModal()">ยกเลิก</button>
          <button type="submit" class="btn btn-primary">บันทึกการแก้ไข (จำลอง)</button>
        </div>
      </form>
    `;
    this.showCustomModal(`แก้ไขข้อมูลสมาชิก: ${m.fullName}`, modalBody);
  },

  saveMemberEdit(memberId) {
    const m = MockDatabase.members.find((x) => x.id === memberId);
    if (!m) return;

    const nameInput = document.getElementById("edit-member-name");
    const roleInput = document.getElementById("edit-member-role");
    const phoneInput = document.getElementById("edit-member-phone");

    this.showPrototypeNoticeModal(
      "จำลองการแก้ไขข้อมูลสมาชิก (Frontend Prototype)",
      `แก้ไขข้อมูลของ "${nameInput.value}" ใน Mock Data เรียบร้อยแล้ว (ยังไม่มีการเชื่อมต่อฐานข้อมูลจริง)`,
      () => {
        m.fullName = nameInput.value.trim();
        m.role = roleInput.value.trim();
        m.phone = phoneInput.value.trim();

        this.closeCustomModal();
        this.renderOfficerMembers();
      }
    );
  },

  /**
   * หน้ารายงานข้อมูลสมาชิก (FR-07, Wireframe 4.14)
   */
  renderOfficerReports() {
    const reportContainer = document.getElementById("report-stats-container");
    if (!reportContainer) return;

    const totalApps = MockDatabase.applications.length;
    const approvedApps = MockDatabase.applications.filter((a) => a.status === "approved").length;
    const pendingApps = MockDatabase.applications.filter((a) => a.status === "pending").length;
    const rejectedApps = MockDatabase.applications.filter((a) => a.status === "rejected").length;

    // สรุปจำนวนตามชมรม
    let clubRowsHtml = "";
    MockDatabase.clubs.forEach((club) => {
      const count = MockDatabase.members.filter((m) => m.clubId === club.id).length;
      const percent = Math.min(100, Math.round((count / (club.maxCapacity || 50)) * 100));
      clubRowsHtml += `
        <tr>
          <td>
            <strong>${club.name}</strong>
            <div class="progress-bar-bg mt-1">
              <div class="progress-bar-fill" style="width: ${percent}%;"></div>
            </div>
          </td>
          <td class="text-right font-bold">${count} คน</td>
          <td class="text-right text-muted text-sm">${club.maxCapacity} คน</td>
        </tr>
      `;
    });

    reportContainer.innerHTML = `
      <div class="grid-stats">
        <div class="stat-card">
          <div class="stat-num">${totalApps}</div>
          <div class="stat-lbl">ผู้สมัครทั้งหมด</div>
        </div>
        <div class="stat-card success">
          <div class="stat-num text-success">${approvedApps}</div>
          <div class="stat-lbl">สมาชิกที่อนุมัติแล้ว</div>
        </div>
        <div class="stat-card warning">
          <div class="stat-num text-warning">${pendingApps}</div>
          <div class="stat-lbl">รอตรวจสอบ</div>
        </div>
        <div class="stat-card danger">
          <div class="stat-num text-danger">${rejectedApps}</div>
          <div class="stat-lbl">ไม่อนุมัติ</div>
        </div>
      </div>

      <h4 class="section-subtitle mt-4">สรุปจำนวนสมาชิกตามชมรม</h4>
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>ชื่อชมรม</th>
              <th class="text-right">จำนวนสมาชิก</th>
              <th class="text-right">ความจุสูงสุด</th>
            </tr>
          </thead>
          <tbody>
            ${clubRowsHtml}
          </tbody>
        </table>
      </div>
    `;
  },

  /**
   * หน้าแสดง QR Code กิจกรรมสำหรับเจ้าหน้าที่ (FR-09, Wireframe 4.16)
   */
  renderOfficerEventQR() {
    const qrDisplayContainer = document.getElementById("officer-qr-display");
    const eventSelect = document.getElementById("officer-event-select");
    const attendeeCountEl = document.getElementById("officer-attendee-count");
    const toggleBtn = document.getElementById("btn-toggle-event-checkin");

    if (!qrDisplayContainer || !eventSelect) return;

    const eventId = eventSelect.value;
    const selectedEvent = MockDatabase.newsAndEvents.find((x) => x.id === eventId);

    if (!selectedEvent) {
      qrDisplayContainer.innerHTML = `<div class="empty-state">กรุณาเลือกกิจกรรม</div>`;
      return;
    }

    const qrSvg = this.generateQRCodeSVG(`EVENT:${selectedEvent.eventCode}|TITLE:${selectedEvent.title}`);
    qrDisplayContainer.innerHTML = `
      <div class="event-qr-wrapper">
        <div class="qr-svg-large">${qrSvg}</div>
        <div class="qr-code-caption font-bold mt-2">รหัสกิจกรรม: ${selectedEvent.eventCode}</div>
        <div class="text-xs text-muted">ให้สมาชิกเปิดหน้า "เช็กชื่อกิจกรรม" เพื่อสแกน QR Code นี้</div>
      </div>
    `;

    if (attendeeCountEl) {
      attendeeCountEl.textContent = `${selectedEvent.attendeesCount || 0} คน`;
    }

    if (toggleBtn) {
      if (selectedEvent.isCheckInOpen) {
        toggleBtn.className = "btn btn-danger";
        toggleBtn.textContent = "🛑 ปิดการเช็กชื่อกิจกรรมนี้";
      } else {
        toggleBtn.className = "btn btn-success";
        toggleBtn.textContent = "▶️ เปิดรับเช็กชื่อกิจกรรมนี้";
      }
    }
  },

  /**
   * Hook เมื่อมีการเปลี่ยน View
   */
  onViewChanged(viewId) {
    if (viewId === "view-news") {
      this.renderNewsAndEvents();
    } else if (viewId === "view-status") {
      this.renderApplicationStatus();
    } else if (viewId === "view-card") {
      this.renderDigitalCard();
    } else if (viewId === "view-officer-dashboard") {
      this.renderOfficerDashboard();
    } else if (viewId === "view-officer-applications") {
      this.renderOfficerApplications();
    } else if (viewId === "view-officer-members") {
      this.renderOfficerMembers();
    } else if (viewId === "view-officer-reports") {
      this.renderOfficerReports();
    } else if (viewId === "view-officer-event-qr") {
      this.renderOfficerEventQR();
    }
  },

  /**
   * Modal แจ้งเตือนข้อจำกัด Frontend Prototype โดยเฉพาะ
   * ห้ามสร้างฟังก์ชันที่แสดงว่าบันทึกสำเร็จจริงหากยังไม่มี Backend
   */
  showPrototypeNoticeModal(title, message, onAcknowledge = null) {
    const modalEl = document.getElementById("app-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalBody = document.getElementById("modal-body");
    const modalConfirmBtn = document.getElementById("modal-confirm-btn");
    const modalCancelBtn = document.getElementById("modal-cancel-btn");

    if (!modalEl) return;

    modalTitle.textContent = title;
    modalBody.innerHTML = `
      <div class="prototype-notice-box">
        <div class="prototype-badge">⚠️ โหมดทดสอบ UI (Frontend Demo)</div>
        <p class="whitespace-pre-line mt-2">${this.escapeHtml(message)}</p>
      </div>
    `;

    modalCancelBtn.style.display = "none";
    modalConfirmBtn.textContent = "รับทราบและดำเนินการต่อ";

    const clickHandler = () => {
      this.closeCustomModal();
      modalConfirmBtn.removeEventListener("click", clickHandler);
      if (typeof onAcknowledge === "function") {
        onAcknowledge();
      }
    };

    modalConfirmBtn.addEventListener("click", clickHandler);
    modalEl.classList.add("active");
  },

  showCustomModal(title, bodyHtml) {
    const modalEl = document.getElementById("app-modal");
    const modalTitle = document.getElementById("modal-title");
    const modalBody = document.getElementById("modal-body");
    const modalConfirmBtn = document.getElementById("modal-confirm-btn");
    const modalCancelBtn = document.getElementById("modal-cancel-btn");

    if (!modalEl) return;

    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;
    modalCancelBtn.style.display = "none";
    modalConfirmBtn.textContent = "ปิดหน้าต่าง";

    const clickHandler = () => {
      this.closeCustomModal();
      modalConfirmBtn.removeEventListener("click", clickHandler);
    };

    modalConfirmBtn.addEventListener("click", clickHandler);
    modalEl.classList.add("active");
  },

  closeCustomModal() {
    const modalEl = document.getElementById("app-modal");
    if (modalEl) modalEl.classList.remove("active");
  },

  showMockBanner(text) {
    const banner = document.getElementById("global-mock-banner");
    if (banner) {
      banner.textContent = text;
      banner.style.display = "block";
    }
  },

  escapeHtml(str) {
    if (!str) return "";
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  },

  /**
   * สร้างภาพเวกเตอร์ QR Code SVG ในตัวแบบ Zero-Dependency (ทำงานแบบออฟไลน์ได้ 100%)
   */
  generateQRCodeSVG(text) {
    // คำนวณ Hash เพื่อสร้าง Matrix จำลองที่ดูสมจริงและมีลักษณะเฉพาะตัวตามข้อความ
    let hash = 0;
    for (let i = 0; i < text.length; i++) {
      hash = (hash << 5) - hash + text.charCodeAt(i);
      hash |= 0;
    }

    const size = 21; // QR Matrix 21x21 (Version 1 size)
    const matrix = Array.from({ length: size }, () => Array(size).fill(false));

    // วาด Finder Patterns (มุมทั้งสาม)
    const drawFinderPattern = (startX, startY) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          if (
            r === 0 || r === 6 || c === 0 || c === 6 ||
            (r >= 2 && r <= 4 && c >= 2 && c <= 4)
          ) {
            matrix[startY + r][startX + c] = true;
          }
        }
      }
    };

    drawFinderPattern(0, 0);       // มุมบนซ้าย
    drawFinderPattern(size - 7, 0); // มุมบนขวา
    drawFinderPattern(0, size - 7); // มุมล่างซ้าย

    // เติมจุด Timing Pattern
    for (let i = 8; i < size - 8; i++) {
      if (i % 2 === 0) {
        matrix[6][i] = true;
        matrix[i][6] = true;
      }
    }

    // เติมจุด Data ตาม Pseudo-Random Seed จากข้อความ
    let seed = Math.abs(hash) || 12345;
    const nextRand = () => {
      seed = (seed * 9301 + 49297) % 233280;
      return seed / 233280;
    };

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        // ข้ามพื้นที่ Finder Patterns
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= size - 8;
        const inBottomLeft = r >= size - 8 && c < 8;
        const inTiming = r === 6 || c === 6;

        if (!inTopLeft && !inTopRight && !inBottomLeft && !inTiming) {
          matrix[r][c] = nextRand() > 0.45;
        }
      }
    }

    // แปลง Matrix เป็นองค์ประกอบ SVG
    let rects = "";
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (matrix[r][c]) {
          rects += `<rect x="${c * 10}" y="${r * 10}" width="10" height="10" fill="#0f172a" />`;
        }
      }
    }

    return `
      <svg viewBox="0 0 ${size * 10} ${size * 10}" class="qr-svg-element" shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#ffffff" />
        ${rects}
      </svg>
    `;
  }
};

window.App = App;

// เมื่อ DOM โหลดสมบูรณ์
document.addEventListener("DOMContentLoaded", () => {
  Navigation.init();
  App.init();
});
