const fields = {
  income: document.getElementById("income"),
  needs: document.getElementById("needs"),
  wants: document.getElementById("wants"),
  savings: document.getElementById("savings"),
  emergencyGoal: document.getElementById("emergencyGoal"),
  retirementRate: document.getElementById("retirementRate"),
  debtPayment: document.getElementById("debtPayment")
};

const statusNode = document.getElementById("status");
const snapshot = document.getElementById("snapshot");
const emergencyResult = document.getElementById("emergencyResult");
const retirementResult = document.getElementById("retirementResult");
const debtResult = document.getElementById("debtResult");
const spendingList = document.getElementById("spendingList");
const spendingTotalNode = document.getElementById("spendingTotal");

const STORAGE_KEY = "financeCompass.v2";

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : 0;
}

function formatUSD(n) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

function recommend() {
  const income = num(fields.income.value);
  fields.needs.value = Math.round(income * 0.5);
  fields.wants.value = Math.round(income * 0.3);
  fields.savings.value = Math.round(income * 0.2);
  render();
}

function getData() {
  return Object.fromEntries(Object.entries(fields).map(([k, el]) => [k, num(el.value)]));
}

function getSpendingItems() {
  const rows = spendingList.querySelectorAll(".spending-row");
  return Array.from(rows).map((row) => ({
    name: row.querySelector(".spending-name").value.trim(),
    amount: num(row.querySelector(".spending-amount").value)
  }));
}

function addSpendingRow(item = { name: "", amount: 0 }) {
  const row = document.createElement("div");
  row.className = "spending-row";
  row.innerHTML = `
    <input class="spending-name" type="text" placeholder="e.g., Rent, Groceries, Transport" value="${item.name}" />
    <input class="spending-amount" type="number" min="0" step="1" value="${item.amount || ""}" placeholder="Amount ($)" />
    <button type="button" class="ghost remove-spending">Remove</button>
  `;

  row.querySelector(".remove-spending").addEventListener("click", () => {
    row.remove();
    render();
  });
  row.querySelectorAll("input").forEach((input) => input.addEventListener("input", render));

  spendingList.appendChild(row);
}

function render() {
  const { income, needs, wants, savings, emergencyGoal, retirementRate, debtPayment } = getData();
  const budgetedTotal = needs + wants + savings;
  const balance = income - budgetedTotal;

  const spendingItems = getSpendingItems().filter((item) => item.name || item.amount > 0);
  const spendingTotal = spendingItems.reduce((sum, item) => sum + item.amount, 0);

  const emergencyTarget = needs * emergencyGoal;
  emergencyResult.textContent = emergencyTarget
    ? `Build toward ${formatUSD(emergencyTarget)} (${emergencyGoal} months of needs).`
    : "Add income and needs to calculate your emergency target.";

  const retirementMonthly = Math.round(income * (retirementRate / 100));
  retirementResult.textContent = retirementMonthly
    ? `${formatUSD(retirementMonthly)}/month invested (${retirementRate}%) can compound strongly in your 20s.`
    : "Set a contribution rate to see projected monthly investing.";

  debtResult.textContent = debtPayment
    ? `${formatUSD(debtPayment)}/month extra debt payment can shorten payoff time significantly.`
    : "No extra debt payment set.";

  spendingTotalNode.textContent = `Total entered spending: ${formatUSD(spendingTotal)}`;

  snapshot.innerHTML = "";
  const lines = [
    `Income: ${formatUSD(income)}`,
    `Planned budget total (needs+wants+savings): ${formatUSD(budgetedTotal)}`,
    `Remaining balance from budget plan: ${formatUSD(balance)}`,
    `Detailed spending items total: ${formatUSD(spendingTotal)}`,
    spendingTotal > income
      ? "⚠️ Your itemized monthly spending is above your income."
      : "✅ Itemized spending is within your income."
  ];

  for (const item of spendingItems) {
    lines.push(`• ${item.name || "Unnamed spending"}: ${formatUSD(item.amount)}`);
  }

  if (!spendingItems.length) {
    lines.push("No spending items added yet. Add rent, bills, groceries, subscriptions, etc.");
  }

  lines.push(balance >= 0 ? "✅ Plan is within your income." : "⚠️ You are over budget. Reduce wants or increase income.");

  for (const line of lines) {
    const li = document.createElement("li");
    li.textContent = line;
    snapshot.appendChild(li);
  }
}

function save() {
  const data = {
    ...getData(),
    spendingItems: getSpendingItems().filter((item) => item.name || item.amount > 0)
  };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  statusNode.textContent = "Plan saved locally on this browser.";
  render();
}

function reset() {
  localStorage.removeItem(STORAGE_KEY);
  Object.values(fields).forEach((el) => (el.value = ""));
  fields.emergencyGoal.value = 6;
  fields.retirementRate.value = 15;
  fields.debtPayment.value = 0;
  spendingList.innerHTML = "";
  addSpendingRow();
  statusNode.textContent = "Plan reset.";
  render();
}

function hydrate() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    addSpendingRow({ name: "Rent", amount: 1200 });
    addSpendingRow({ name: "Groceries", amount: 350 });
    addSpendingRow({ name: "Transport", amount: 160 });
    return;
  }

  try {
    const parsed = JSON.parse(raw);
    Object.entries(parsed).forEach(([k, value]) => {
      if (fields[k]) fields[k].value = value;
    });

    spendingList.innerHTML = "";
    const savedItems = Array.isArray(parsed.spendingItems) ? parsed.spendingItems : [];
    if (savedItems.length) {
      savedItems.forEach((item) => addSpendingRow(item));
    } else {
      addSpendingRow();
    }

    statusNode.textContent = "Loaded your last saved plan.";
  } catch {
    statusNode.textContent = "Saved data was invalid and has been ignored.";
    spendingList.innerHTML = "";
    addSpendingRow();
  }
}

document.getElementById("recommendBtn").addEventListener("click", recommend);
document.getElementById("saveBtn").addEventListener("click", save);
document.getElementById("resetBtn").addEventListener("click", reset);
document.getElementById("addSpendingBtn").addEventListener("click", () => {
  addSpendingRow();
  render();
});
Object.values(fields).forEach((el) => el.addEventListener("input", render));

hydrate();
render();
