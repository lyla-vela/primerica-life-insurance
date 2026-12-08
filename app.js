// Primerica Life Insurance — public site
// Form submissions POST to /api/lead (Vercel serverless function), which emails
// Lila at lilavelamartinez@gmail.com via FormSubmit (no API key). The lead is
// also saved in this browser (localStorage) as a backup, and the keyword-gated
// list below shows this browser's saved leads only. The keyword gate is a
// simple privacy screen, not strong security: keyword "empowering".
(function () {
  'use strict';

  var KEYWORD = 'empowering';
  var STORAGE_KEY = 'primerica-life-insurance-leads';
  var ADVISOR_PHONE = '+14082235769';
  var ADVISOR_EMAIL = 'lilavelamartinez@gmail.com';
  var FINAL_EXPENSES = 15000;

  function $(id) { return document.getElementById(id); }
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function loadLeads() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function saveLeads(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (e) { /* storage unavailable */ }
  }

  // Coverage estimator: income * years + debts + $15,000 final expenses
  var incomeEl = $('income'), yearsEl = $('years'), debtsEl = $('debts');
  function estimate() {
    var income = parseFloat(incomeEl.value);
    var years = parseInt(yearsEl.value, 10);
    var debts = parseFloat(debtsEl.value);
    $('incomeOut').textContent = money(income);
    $('yearsOut').textContent = years + (years === 1 ? ' year' : ' years');
    $('debtsOut').textContent = money(debts);
    var incomePart = income * years;
    var total = incomePart + debts + FINAL_EXPENSES;
    $('estimateTotal').textContent = money(total);
    $('estimateBreakdown').textContent = money(incomePart) + ' to replace ' + years +
      (years === 1 ? ' year' : ' years') + ' of income, ' + money(debts) +
      ' to clear debts, and ' + money(FINAL_EXPENSES) + ' set aside for final expenses.';
  }
  [incomeEl, yearsEl, debtsEl].forEach(function (el) {
    if (el) el.addEventListener('input', estimate);
  });
  estimate();

  // Lead form — posts to the backend, which emails Lila
  var form = $('leadForm');
  var formError = $('formError');
  var confirmation = $('confirmation');
  var submitBtn = $('submitBtn');
  if (form) {
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = $('fullName').value.trim();
      var age = parseInt($('age').value, 10);
      var phone = $('phone').value.trim();
      var note = $('note').value.trim();
      if (!name || !age || age < 18 || age > 100 || !phone) {
        formError.hidden = false;
        formError.textContent = 'Please fill in your full name, an age between 18 and 100, and a phone number.';
        return;
      }
      formError.hidden = true;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending…';

      var payload = { name: name, age: age, phone: phone, note: note };
      fetch('/api/lead', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) { return res.json().catch(function () { return {}; }); })
      .then(function (data) { showConfirmation(name, age, phone, data); })
      .catch(function () { showConfirmation(name, age, phone, { email: 'failed' }); })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Request a callback from Lila';
      });
    });
  }

  function showConfirmation(name, age, phone, data) {
    var firstName = name.split(/\s+/)[0];
    $('confirmHeading').textContent = "You're on Lila's list, " + firstName + '.';
    var emailStatus = data && data.email;
    var body;
    if (emailStatus === 'sent') {
      body = 'Your request is saved — name, age ' + age + ', and ' + phone +
        ". We're also emailing your details to Lila Vela Martinez at " + ADVISOR_EMAIL +
        ' so she has them right away.';
    } else if (emailStatus === 'pending-activation') {
      body = 'Your request is saved — name, age ' + age + ', and ' + phone +
        '. The email to Lila needs one first-time activation on her side before it can go through, so please reach her directly too — send her a text at (408) 223-5769; we\'ve written the first message for you:';
    } else {
      body = "We couldn't start the email to Lila Vela Martinez, so please reach her directly — send her a text at (408) 223-5769; we've written the first message for you:";
    }
    $('confirmBody').textContent = body;

    var lead = {
      name: name, age: age, phone: phone, note: $('note').value.trim(),
      email: emailStatus || 'unknown',
      date: new Date().toISOString().slice(0, 10)
    };
    var leads = loadLeads();
    leads.unshift(lead);
    saveLeads(leads);
    renderLeads();

    var smsBody = 'Hi Lila, I would like to ask about Primerica life insurance. My name is ' + name +
      ', I am ' + age + ', and my phone is ' + phone + '. Please call me back.';
    $('textLila').href = 'sms:' + ADVISOR_PHONE + '?&body=' + encodeURIComponent(smsBody);
    form.hidden = true;
    confirmation.hidden = false;
    confirmation.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  var anotherBtn = $('anotherRequest');
  if (anotherBtn) {
    anotherBtn.addEventListener('click', function () {
      confirmation.hidden = true;
      form.hidden = false;
      form.reset();
      estimate();
    });
  }

  // Keyword-gated callback list (this browser's saved leads)
  var keywordInput = $('keywordInput');
  var keywordError = $('keywordError');
  var keywordBox = $('keywordBox');
  var leadListBox = $('leadListBox');
  var leadList = $('leadList');
  var noLeads = $('noLeads');

  function renderLeads() {
    var leads = loadLeads();
    $('leadCount').textContent = leads.length ? '(' + leads.length + ')' : '';
    leadList.innerHTML = '';
    noLeads.hidden = leads.length > 0;
    leads.forEach(function (lead) {
      var li = document.createElement('li');
      var strong = document.createElement('strong');
      strong.textContent = lead.name + ' — age ' + lead.age;
      var meta = document.createElement('div');
      meta.textContent = (lead.date || '') + ' · Email to Lila: ' + (lead.email || 'unknown') +
        (lead.note ? ' · ' + lead.note : '');
      var phoneLink = document.createElement('a');
      phoneLink.href = 'tel:' + String(lead.phone).replace(/[^0-9+]/g, '');
      phoneLink.textContent = lead.phone;
      li.appendChild(strong);
      li.appendChild(meta);
      li.appendChild(phoneLink);
      leadList.appendChild(li);
    });
  }

  var unlockBtn = $('unlockBtn');
  if (unlockBtn) {
    unlockBtn.addEventListener('click', function () {
      var entered = (keywordInput.value || '').trim().toLowerCase();
      if (entered === KEYWORD) {
        keywordError.hidden = true;
        keywordBox.hidden = true;
        leadListBox.hidden = false;
        renderLeads();
      } else {
        keywordError.hidden = false;
      }
    });
    keywordInput.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter') { ev.preventDefault(); unlockBtn.click(); }
    });
  }
  var lockBtn = $('lockBtn');
  if (lockBtn) {
    lockBtn.addEventListener('click', function () {
      leadListBox.hidden = true;
      keywordBox.hidden = false;
      keywordInput.value = '';
      keywordError.hidden = true;
    });
  }
})();
