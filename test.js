// Basic form behavior, validation, file drag-drop + preview
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('registrationForm');
    const amount = document.getElementById('amount');
    const paymentPeriod = document.getElementById('paymentPeriod');
    const fileInput = document.getElementById('fileInput');
    const dropZone = document.getElementById('dropZone');
    const preview = document.getElementById('preview');
    const formMessage = document.getElementById('formMessage');
  
    // Update amount when payment period changes
    paymentPeriod.addEventListener('change', () => {
      amount.value = paymentPeriod.value;
    });
  
    // Drag & drop events
    ['dragenter','dragover'].forEach(evt => {
      dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
      });
    });
    ['dragleave','drop','dragend'].forEach(evt => {
      dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
      });
    });
  
    dropZone.addEventListener('drop', (e) => {
      const dt = e.dataTransfer;
      if (dt && dt.files && dt.files.length) {
        fileInput.files = dt.files;
        handleFiles(dt.files);
      }
    });
  
    fileInput.addEventListener('change', (e) => {
      handleFiles(e.target.files);
    });
  
    function handleFiles(files) {
      preview.innerHTML = '';
      const f = files[0];
      if (!f) return;
      const maxSize = 2 * 1024 * 1024; // 2MB
      const allowed = ['image/jpeg','image/png','image/jpg'];
      if (!allowed.includes(f.type)) {
        showFieldError('fileInput', 'Unsupported file type. Use JPG or PNG.');
        fileInput.value = '';
        return;
      }
      if (f.size > maxSize) {
        showFieldError('fileInput', 'File too large. Max 2MB.');
        fileInput.value = '';
        return;
      }
      clearFieldError('fileInput');
  
      const img = document.createElement('img');
      img.alt = 'proof';
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target.result;
      };
      reader.readAsDataURL(f);
      preview.appendChild(img);
    }
  
    function showFieldError(name, message) {
      const el = document.querySelector(`.error[data-for="${name}"]`);
      if (el) el.textContent = message;
    }
    function clearFieldError(name) {
      const el = document.querySelector(`.error[data-for="${name}"]`);
      if (el) el.textContent = '';
    }
  
    // Simple validation on submit
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      clearAllErrors();
      formMessage.textContent = '';
  
      let valid = true;
      const requiredFields = [
        {id:'firstName', label:'First name'},
        {id:'lastName', label:'Last name'},
        {id:'contactNumber', label:'Contact number'},
        {id:'chapter', label:'Chapter'},
        {id:'email', label:'Email'},
        {id:'fileInput', label:'Proof of payment'}
      ];
  
      requiredFields.forEach(f => {
        const el = document.getElementById(f.id);
        if (!el) return;
        // file input check
        if (f.id === 'fileInput') {
          if (!el.files || !el.files.length) {
            showFieldError(f.id, `${f.label} is required.`);
            valid = false;
          }
          return;
        }
        if (!el.value || el.value.trim() === '') {
          showFieldError(f.id, `${f.label} is required.`);
          valid = false;
        }
      });
  
      // basic email check
      const email = document.getElementById('email').value.trim();
      if (email && !/^\S+@\S+\.\S+$/.test(email)) {
        showFieldError('email', 'Enter a valid email address.');
        valid = false;
      }
  
      // basic phone check (allow digits, +, spaces)
      const phone = document.getElementById('contactNumber').value.trim();
      if (phone && !/^[\d\+\s\-]{7,18}$/.test(phone)) {
        showFieldError('contactNumber', 'Enter a valid contact number.');
        valid = false;
      }
  
      if (!valid) {
        formMessage.style.color = '#d9534f';
        formMessage.textContent = 'Please fix the errors above and try again.';
        return;
      }
  
      // Simulate form submission
      const data = new FormData(form);
      // Add selected file (for demonstration)
      if (fileInput.files[0]) data.set('proof', fileInput.files[0]);
  
      // In a real implementation you would POST `data` to your server.
      // For demo, we show success message.
      formMessage.style.color = '#0b63d6';
      formMessage.textContent = 'Registration submitted. Thank you!';
  
      // Optionally reset form after short delay
      setTimeout(() => {
        form.reset();
        preview.innerHTML = '';
        amount.value = document.getElementById('paymentPeriod').value;
      }, 1500);
    });
  
    document.querySelector('button[type="reset"]').addEventListener('click', () => {
      preview.innerHTML = '';
      clearAllErrors();
      formMessage.textContent = '';
    });
  
    function clearAllErrors() {
      document.querySelectorAll('.error').forEach(el => el.textContent = '');
    }
  });