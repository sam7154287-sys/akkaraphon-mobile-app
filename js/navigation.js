/**
 * navigation.js
 * จัดการการเปลี่ยนหน้าจอ (SPA Navigation), เมนูด้านล่าง (Bottom Nav),
 * และการจำลองเปลี่ยนบทบาทผู้ใช้ (Role Switcher: ผู้สมัคร / สมาชิก / เจ้าหน้าที่)
 * ตาม Sitemap ข้อ 2 และ Wireframes ใน Design.md
 */

const Navigation = {
  currentView: "view-home",
  currentRole: "applicant", // 'applicant' | 'member' | 'officer'

  init() {
    // กำหนด Event Listener สำหรับปุ่มนำทางทั้งหมดที่มี attribute [data-navigate]
    document.addEventListener("click", (e) => {
      const navBtn = e.target.closest("[data-navigate]");
      if (navBtn) {
        e.preventDefault();
        const targetView = navBtn.getAttribute("data-navigate");
        this.navigateTo(targetView);
      }

      // ตรวจสอบการคลิกสลับบทบาท (Role Switcher)
      const roleBtn = e.target.closest("[data-role]");
      if (roleBtn) {
        e.preventDefault();
        const newRole = roleBtn.getAttribute("data-role");
        this.setRole(newRole);
      }
    });

    // ตรวจสอบ URL Hash หากมี
    window.addEventListener("hashchange", () => {
      const hash = window.location.hash.replace("#", "");
      if (hash && document.getElementById(hash)) {
        this.navigateTo(hash, false);
      }
    });

    // เริ่มต้นแสดงผลหน้าแรก
    const initialHash = window.location.hash.replace("#", "");
    if (initialHash && document.getElementById(initialHash)) {
      this.navigateTo(initialHash, false);
    } else {
      this.navigateTo("view-home", false);
    }

    this.updateRoleUI();
  },

  /**
   * สลับหน้าจอ
   * @param {string} viewId - ID ของ section ที่ต้องการแสดง
   * @param {boolean} updateHistory - ปรับปรุง Hash ใน URL หรือไม่
   */
  navigateTo(viewId, updateHistory = true) {
    const targetEl = document.getElementById(viewId);
    if (!targetEl) {
      console.warn(`View ID "${viewId}" not found.`);
      return;
    }

    // ซ่อนทุก view
    const allViews = document.querySelectorAll(".app-view");
    allViews.forEach((view) => {
      view.classList.remove("active");
    });

    // แสดง view เป้าหมาย
    targetEl.classList.add("active");
    this.currentView = viewId;

    if (updateHistory) {
      window.location.hash = viewId;
    }

    // อัปเดตสถานะปุ่มใน Bottom Nav
    this.updateBottomNav(viewId);

    // เลื่อนหน้าจอกลับขึ้นบนสุด
    window.scrollTo({ top: 0, behavior: "smooth" });

    // เรียก hook การแสดงผลเฉพาะหน้า
    if (window.App && typeof window.App.onViewChanged === "function") {
      window.App.onViewChanged(viewId);
    }
  },

  /**
   * ปรับปรุงสถานะ Active บน Bottom Nav
   */
  updateBottomNav(viewId) {
    const navItems = document.querySelectorAll(".bottom-nav .nav-item");
    navItems.forEach((item) => {
      const target = item.getAttribute("data-navigate");
      if (target === viewId) {
        item.classList.add("active");
      } else {
        item.classList.remove("active");
      }
    });
  },

  /**
   * เปลี่ยนบทบาทผู้ใช้งาน (Demo Role Switcher)
   */
  setRole(role) {
    this.currentRole = role;
    MockDatabase.currentUser.role = role;

    // อัปเดตปุ่มเลือกบทบาท
    const roleButtons = document.querySelectorAll("[data-role]");
    roleButtons.forEach((btn) => {
      if (btn.getAttribute("data-role") === role) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    this.updateRoleUI();

    // แจ้งเตือนสลับบทบาท
    let roleThai = "ผู้สมัคร (Student/Applicant)";
    let defaultView = "view-home";
    if (role === "member") {
      roleThai = "สมาชิกชมรมที่อนุมัติแล้ว (Member)";
      defaultView = "view-card";
    } else if (role === "officer") {
      roleThai = "เจ้าหน้าที่ชมรม (Club Officer)";
      defaultView = "view-officer-dashboard";
    }

    App.showMockBanner(`สลับบทบาททดสอบเป็น: "${roleThai}" เรียบร้อยแล้ว`);
    this.navigateTo(defaultView);
  },

  /**
   * ปรับการแสดงผลของเมนูและองค์ประกอบตามบทบาท
   */
  updateRoleUI() {
    const role = this.currentRole;
    document.body.setAttribute("data-current-role", role);

    const roleBadge = document.getElementById("current-role-badge");
    if (roleBadge) {
      if (role === "officer") {
        roleBadge.className = "role-badge role-officer";
        roleBadge.textContent = "เจ้าหน้าที่ชมรม";
      } else if (role === "member") {
        roleBadge.className = "role-badge role-member";
        roleBadge.textContent = "สมาชิกชมรม";
      } else {
        roleBadge.className = "role-badge role-applicant";
        roleBadge.textContent = "ผู้สมัคร / นักเรียน";
      }
    }

    // ควบคุมการแสดงผล Bottom Nav ตามบทบาท
    const bottomNav = document.getElementById("bottom-nav");
    if (bottomNav) {
      if (role === "officer") {
        bottomNav.classList.add("is-officer");
      } else {
        bottomNav.classList.remove("is-officer");
      }
    }
  }
};

window.Navigation = Navigation;
