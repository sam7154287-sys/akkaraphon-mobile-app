/**
 * validation.js
 * จัดการตรวจสอบความถูกต้องของข้อมูล (Form Validation) และแสดงข้อความแจ้งเตือนใกล้ช่องกรอก
 * ตามข้อกำหนด NFR-02 และ NFR-05 ในเอกสาร Requirements.md และ Design.md
 */

const FormValidator = {
  // กฎการตรวจสอบ (Validation Rules)
  rules: {
    // ต้องไม่เป็นค่าว่าง
    required(value) {
      if (!value || value.trim() === "") {
        return "กรุณากรอกข้อมูลในช่องนี้";
      }
      return null;
    },

    // ตรวจสอบรหัสนักเรียน/นักศึกษา (ตัวเลข 8-10 หลัก)
    studentId(value) {
      if (!value || value.trim() === "") {
        return "กรุณากรอกรหัสนักเรียน/นักศึกษา";
      }
      const cleaned = value.trim();
      if (!/^\d{8,10}$/.test(cleaned)) {
        return "รหัสนักเรียน/นักศึกษาต้องเป็นตัวเลข 8-10 หลัก (เช่น 66010023)";
      }
      return null;
    },

    // ตรวจสอบช่องทางติดต่อ (อีเมลหรือเบอร์โทรศัพท์)
    contactChannel(value) {
      if (!value || value.trim() === "") {
        return "กรุณาระบุอีเมลหรือเบอร์โทรศัพท์สำหรับติดต่อ";
      }
      const val = value.trim();
      const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      const isPhone = /^0\d{8,9}$/.test(val.replace(/[-\s]/g, ""));
      if (!isEmail && !isPhone) {
        return "รูปแบบติดต่อไม่ถูกต้อง (กรุณากรอกอีเมล เช่น user@domain.com หรือเบอร์มือถือ 10 หลัก)";
      }
      return null;
    },

    // ตรวจสอบอีเมล
    email(value) {
      if (!value || value.trim() === "") {
        return "กรุณากรอกอีเมล";
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        return "รูปแบบอีเมลไม่ถูกต้อง (เช่น example@student.ac.th)";
      }
      return null;
    },

    // ตรวจสอบเบอร์โทรศัพท์
    phone(value) {
      if (!value || value.trim() === "") {
        return "กรุณากรอกเบอร์โทรศัพท์";
      }
      const cleaned = value.trim().replace(/[-\s]/g, "");
      if (!/^0\d{8,9}$/.test(cleaned)) {
        return "เบอร์โทรศัพท์ต้องขึ้นต้นด้วย 0 และมีตัวเลข 9-10 หลัก";
      }
      return null;
    },

    // ตรวจสอบรหัสผ่าน (อย่างน้อย 6 ตัวอักษร)
    password(value) {
      if (!value || value.length < 6) {
        return "รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร";
      }
      return null;
    },

    // ยืนยันรหัสผ่าน
    confirmPassword(value, targetPassword) {
      if (!value) {
        return "กรุณากรอกยืนยันรหัสผ่าน";
      }
      if (value !== targetPassword) {
        return "รหัสผ่านยืนยันไม่ตรงกับรหัสผ่านด้านบน";
      }
      return null;
    },

    // ตรวจสอบการเลือกชมรม
    clubSelect(value) {
      if (!value || value === "" || value === "default") {
        return "กรุณาเลือกชมรมที่ต้องการสมัคร";
      }
      return null;
    }
  },

  /**
   * แสดงข้อความแจ้งเตือนข้อผิดพลาดใต้ช่องกรอก
   * @param {HTMLElement} inputElement - องค์ประกอบ Input/Select/Textarea
   * @param {string|null} errorMessage - ข้อความผิดพลาด หรือ null หากถูกต้อง
   */
  setError(inputElement, errorMessage) {
    if (!inputElement) return;
    
    // ค้นหากลุ่มฟอร์ม (form-group) ที่เป็น parent
    const formGroup = inputElement.closest(".form-group") || inputElement.parentElement;
    let errorDisplay = formGroup.querySelector(".error-message");

    if (!errorDisplay) {
      errorDisplay = document.createElement("div");
      errorDisplay.className = "error-message";
      errorDisplay.setAttribute("aria-live", "polite");
      formGroup.appendChild(errorDisplay);
    }

    if (errorMessage) {
      inputElement.classList.add("is-invalid");
      inputElement.classList.remove("is-valid");
      errorDisplay.textContent = errorMessage;
      errorDisplay.style.display = "block";
    } else {
      inputElement.classList.remove("is-invalid");
      inputElement.classList.add("is-valid");
      errorDisplay.textContent = "";
      errorDisplay.style.display = "none";
    }
  },

  /**
   * ล้างข้อความแจ้งเตือนในฟอร์มทั้งหมด
   * @param {HTMLFormElement} formElement
   */
  clearErrors(formElement) {
    if (!formElement) return;
    const inputs = formElement.querySelectorAll(".is-invalid, .is-valid");
    inputs.forEach((input) => {
      input.classList.remove("is-invalid", "is-valid");
    });
    const errorDisplays = formElement.querySelectorAll(".error-message");
    errorDisplays.forEach((msg) => {
      msg.textContent = "";
      msg.style.display = "none";
    });
  }
};

window.FormValidator = FormValidator;
