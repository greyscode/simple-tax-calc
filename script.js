// Tax year 2026-27 (Income-tax Act 2025). Not tax advice.

var NEW_SLABS = [
  [400000, 0],
  [800000, 0.05],
  [1200000, 0.1],
  [1600000, 0.15],
  [2000000, 0.2],
  [2400000, 0.25],
  [Infinity, 0.3]
];

var OLD_SLABS = {
  below60: [[250000, 0], [500000, 0.05], [1000000, 0.2], [Infinity, 0.3]],
  senior: [[300000, 0], [500000, 0.05], [1000000, 0.2], [Infinity, 0.3]],
  superSenior: [[500000, 0], [1000000, 0.2], [Infinity, 0.3]]
};

var amountFormat = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
var moneyFormat = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0
});

var ageGroup = "below60";
var selectedRegime = "new";
var amountIds = ["salary", "other", "d80c", "d80d", "loan", "dother", "pf", "pt"];
var TAX_STATE_KEY = "tax-calc-state";
var DEFAULT_INPUTS = {
  salary: "20,00,000",
  other: "",
  d80c: "",
  d80d: "",
  loan: "",
  dother: "",
  pf: "6,000",
  pt: "200"
};

function syncAgeToggle() {
  var ageToggle = document.querySelector(".age-toggle");
  ageToggle.dataset.active = ageGroup;
  ageToggle.querySelectorAll(".toggle-btn").forEach(function (button) {
    var active = button.dataset.age === ageGroup;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
}

function resetInputs() {
  amountIds.forEach(function (id) {
    document.getElementById(id).value = DEFAULT_INPUTS[id];
  });
  document.getElementById("usePf").checked = true;
  document.getElementById("usePt").checked = true;
  ageGroup = "below60";
  selectedRegime = "new";
  syncAgeToggle();
  setTheme("auto");
  render();
}

function loadState() {
  try {
    var raw = localStorage.getItem(TAX_STATE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    return null;
  }
}

function saveState() {
  var state = { inputs: {}, ageGroup: ageGroup, selectedRegime: selectedRegime };
  amountIds.forEach(function (id) {
    state.inputs[id] = document.getElementById(id).value;
  });
  state.usePf = document.getElementById("usePf").checked;
  state.usePt = document.getElementById("usePt").checked;
  try {
    localStorage.setItem(TAX_STATE_KEY, JSON.stringify(state));
  } catch (error) {
    // The calculator still works when storage is blocked or full.
  }
}

function restoreState() {
  var state = loadState();
  if (!state || typeof state !== "object") return;

  if (state.inputs && typeof state.inputs === "object") {
    amountIds.forEach(function (id) {
      if (typeof state.inputs[id] === "string") {
        document.getElementById(id).value = state.inputs[id];
      }
    });
  }

  if (Object.prototype.hasOwnProperty.call(OLD_SLABS, state.ageGroup)) {
    ageGroup = state.ageGroup;
  }
  if (state.selectedRegime === "new" || state.selectedRegime === "old") {
    selectedRegime = state.selectedRegime;
  }
  if (typeof state.usePf === "boolean") document.getElementById("usePf").checked = state.usePf;
  if (typeof state.usePt === "boolean") document.getElementById("usePt").checked = state.usePt;

  syncAgeToggle();
}

function money(n) {
  return moneyFormat.format(Math.round(n));
}

function parseAmount(value) {
  var digits = String(value).replace(/[^\d]/g, "");
  return digits ? Number(digits) : 0;
}

function num(id) {
  return parseAmount(document.getElementById(id).value);
}

function formatAmountInput(input) {
  var raw = input.value;
  var cursor = input.selectionStart == null ? raw.length : input.selectionStart;
  var digitsBefore = raw.slice(0, cursor).replace(/[^\d]/g, "").length;
  var n = parseAmount(raw);
  var formatted = n ? amountFormat.format(n) : "";
  input.value = formatted;
  var pos = formatted.length;
  var seen = 0;
  for (var i = 0; i < formatted.length; i++) {
    if (/\d/.test(formatted[i])) seen += 1;
    if (seen >= digitsBefore) {
      pos = i + 1;
      break;
    }
  }
  input.setSelectionRange(pos, pos);
}

function slabTax(income, slabs) {
  var tax = 0, prev = 0, rows = [];
  for (var i = 0; i < slabs.length; i++) {
    var cap = slabs[i][0], rate = slabs[i][1];
    var slice = Math.max(0, Math.min(income, cap) - prev);
    var t = slice * rate;
    if (slice > 0) rows.push([prev, cap, rate, t]);
    tax += t;
    prev = cap;
    if (income <= cap) break;
  }
  return { tax: tax, rows: rows };
}

function rebate(income, tax, isNew) {
  if (isNew) {
    if (income <= 1200000) return Math.min(tax, 60000);
    var extra = income - 1200000;
    return tax > extra ? tax - extra : 0;
  }
  return income <= 500000 ? Math.min(tax, 12500) : 0;
}

function surchargeRate(income, isNew) {
  if (income <= 5000000) return 0;
  if (income <= 10000000) return 0.1;
  if (income <= 20000000) return 0.15;
  if (income <= 50000000) return 0.25;
  return isNew ? 0.25 : 0.37;
}

function compute(income, slabs, isNew) {
  var s = slabTax(income, slabs);
  var reb = rebate(income, s.tax, isNew);
  var after = Math.max(0, s.tax - reb);
  var rate = surchargeRate(income, isNew);
  var sur = after * rate;
  var cess = (after + sur) * 0.04;
  return {
    tax: s.tax,
    rebate: reb,
    surcharge: sur,
    cess: cess,
    total: after + sur + cess,
    rows: s.rows
  };
}

function metaRow(label, value) {
  return "<div><dt>" + label + "</dt><dd>" + value + "</dd></div>";
}

function fillCard(prefix, r, sd, deductions, taxable) {
  document.getElementById(prefix + "Total").textContent = money(r.total);
  var glance = "";
  glance += metaRow("Taxable income", money(taxable));
  glance += metaRow("Standard deduction", "− " + money(sd));
  glance += metaRow("Deductions", "− " + money(deductions));
  document.getElementById(prefix + "Meta").innerHTML = glance;
  var html = "";
  for (var i = 0; i < r.rows.length; i++) {
    var row = r.rows[i];
    var to = row[1] === Infinity ? "above" : money(row[1]);
    html += metaRow(money(row[0]) + " – " + to + " @ " + Math.round(row[2] * 100) + "%", money(row[3]));
  }
  html += metaRow("Tax", money(r.tax));
  html += metaRow("Rebate", "− " + money(r.rebate));
  html += metaRow("Surcharge", money(r.surcharge));
  html += metaRow("Cess 4%", money(r.cess));
  document.getElementById(prefix + "Breakdown").innerHTML = html;
}

function render() {
  var salary = num("salary");
  var gross = salary + num("other");
  var oldDeds =
    Math.min(num("d80c"), 150000) +
    num("d80d") +
    Math.min(num("loan"), 200000) +
    num("dother");

  var newSd = Math.min(salary, 75000);
  var oldSd = Math.min(salary, 50000);
  var newTaxable = Math.max(0, gross - newSd);
  var oldTaxable = Math.max(0, gross - oldSd - oldDeds);

  var neu = compute(newTaxable, NEW_SLABS, true);
  var old = compute(oldTaxable, OLD_SLABS[ageGroup], false);

  var v = document.getElementById("verdict");
  var newCard = document.getElementById("newCard");
  var oldCard = document.getElementById("oldCard");
  var newOn = selectedRegime === "new";
  newCard.classList.toggle("is-selected", newOn);
  oldCard.classList.toggle("is-selected", !newOn);
  newCard.querySelector("[data-regime]").setAttribute("aria-checked", newOn ? "true" : "false");
  oldCard.querySelector("[data-regime]").setAttribute("aria-checked", newOn ? "false" : "true");
  document.getElementById("newPick").textContent = newOn ? "Selected" : "Select";
  document.getElementById("oldPick").textContent = newOn ? "Select" : "Selected";

  if (neu.total < old.total - 0.5) {
    v.textContent = "New regime is lower by " + money(old.total - neu.total);
  } else if (old.total < neu.total - 0.5) {
    v.textContent = "Old regime is lower by " + money(neu.total - old.total);
  } else {
    v.textContent = "Both regimes: " + money(neu.total);
  }

  fillCard("new", neu, newSd, 0, newTaxable);
  fillCard("old", old, oldSd, oldDeds, oldTaxable);

  var tax = newOn ? neu.total : old.total;
  var pf = document.getElementById("usePf").checked ? num("pf") : 0;
  var pt = document.getElementById("usePt").checked ? num("pt") : 0;
  var monthlyGross = salary / 12;
  var monthlyTax = tax / 12;
  var monthly = Math.max(0, monthlyGross - monthlyTax - pf - pt);
  var overall = monthly * 12;

  document.getElementById("takehomeRegime").textContent =
    "· " + (newOn ? "new" : "old") + " regime";
  document.getElementById("monthlyValue").textContent = money(monthly);
  document.getElementById("overallValue").textContent = "Overall " + money(overall);

  var th = "";
  th += metaRow("Gross monthly salary", money(monthlyGross));
  th += metaRow("Income tax / 12", "− " + money(monthlyTax));
  if (pf) th += metaRow("PF", "− " + money(pf));
  if (pt) th += metaRow("Professional tax", "− " + money(pt));
  th += metaRow("Monthly in-hand", money(monthly));
  th += metaRow("Overall (12 months)", money(overall));
  document.getElementById("takehomeMeta").innerHTML = th;
  saveState();
}

function onAmountInput(event) {
  if (event.target.type === "text") formatAmountInput(event.target);
  render();
}

document.getElementById("form").addEventListener("input", onAmountInput);
document.getElementById("takehome").addEventListener("input", onAmountInput);
document.getElementById("takehome").addEventListener("change", render);

document.querySelector('[data-regime="new"]').addEventListener("click", function () {
  selectedRegime = "new";
  render();
});
document.querySelector('[data-regime="old"]').addEventListener("click", function () {
  selectedRegime = "old";
  render();
});

document.querySelectorAll(".age-toggle .toggle-btn").forEach(function (btn) {
  btn.addEventListener("click", function () {
    ageGroup = btn.getAttribute("data-age");
    var group = btn.closest(".age-toggle");
    group.dataset.active = ageGroup;
    group.querySelectorAll(".toggle-btn").forEach(function (b) {
      var active = b === btn;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", active ? "true" : "false");
    });
    render();
  });
});

var themeToggle = document.getElementById("theme-toggle");
function setTheme(theme) {
  var valid = theme === "light" || theme === "dark" ? theme : "auto";
  document.documentElement.dataset.theme = valid;
  themeToggle.dataset.active = valid;
  themeToggle.querySelectorAll(".toggle-btn").forEach(function (button) {
    var active = button.dataset.theme === valid;
    button.classList.toggle("is-active", active);
    button.setAttribute("aria-pressed", active ? "true" : "false");
  });
  try { localStorage.setItem("tax-theme", valid); } catch (error) { /* Storage can be unavailable in private contexts. */ }
}

themeToggle.querySelectorAll(".toggle-btn").forEach(function (button) {
  button.addEventListener("click", function () { setTheme(button.dataset.theme); });
});
var savedTheme = "auto";
try { savedTheme = localStorage.getItem("tax-theme") || "auto"; } catch (error) { /* Keep the system appearance. */ }
setTheme(savedTheme);

var resetInputsButton = document.getElementById("reset-inputs");
resetInputsButton.addEventListener("click", function () {
  resetInputs();
});

restoreState();
amountIds.forEach(function (id) {
  formatAmountInput(document.getElementById(id));
});
render();
