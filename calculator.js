const form = document.getElementById('transaction-form');
const transactionList = document.getElementById('transaction-list');

const incomeEl = document.getElementById('income');
const expenseEl = document.getElementById('expense');
const balanceEl = document.getElementById('balance');

let transactions = JSON.parse(localStorage.getItem('transactions')) || [];


// Chart Data
const categoryTotals = {
  Salary: 0,
  Food: 0,
  Travel: 0,
  Shopping: 0,
  Bills: 0,
  Entertainment: 0
};


// Chart Setup
const ctx = document.getElementById('expenseChart').getContext('2d');

const expenseChart = new Chart(ctx, {
  type: 'doughnut',
  data: {
    labels: Object.keys(categoryTotals),
    datasets: [{
      data: Object.values(categoryTotals),
      borderWidth: 2
    }]
  },
  options: {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: 'white'
        }
      }
    }
  }
});


// Add Transaction
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const title = document.getElementById('title').value;
  const amount = Number(document.getElementById('amount').value);
  const type = document.getElementById('type').value;
  const category = document.getElementById('category').value;

  const transaction = {
    id: Date.now(),
    title,
    amount,
    type,
    category
  };

  transactions.push(transaction);

  saveTransactions();
  renderTransactions();
  updateSummary();
  updateChart();

  form.reset();
});


// Render Transactions
function renderTransactions() {
  transactionList.innerHTML = '';

  transactions.forEach(transaction => {

    const li = document.createElement('li');
    li.classList.add('transaction-item');

    li.innerHTML = `
      <div class="transaction-info">
        <span class="transaction-title">${transaction.title}</span>
        <span class="transaction-category">${transaction.category}</span>
      </div>

      <div>
        <span class="${transaction.type === 'income' ? 'amount-income' : 'amount-expense'}">
          ${transaction.type === 'income' ? '+' : '-'} ₹${transaction.amount}
        </span>

        <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">✖</button>
      </div>
    `;

    transactionList.appendChild(li);
  });
}


// Delete Transaction
function deleteTransaction(id) {
  transactions = transactions.filter(transaction => transaction.id !== id);

  saveTransactions();
  renderTransactions();
  updateSummary();
  updateChart();
}


// Update Summary
function updateSummary() {

  const income = transactions
    .filter(transaction => transaction.type === 'income')
    .reduce((acc, transaction) => acc + transaction.amount, 0);

  const expense = transactions
    .filter(transaction => transaction.type === 'expense')
    .reduce((acc, transaction) => acc + transaction.amount, 0);

  const balance = income - expense;

  incomeEl.textContent = `₹${income}`;
  expenseEl.textContent = `₹${expense}`;
  balanceEl.textContent = `₹${balance}`;
}


// Update Chart
function updateChart() {

  Object.keys(categoryTotals).forEach(category => {
    categoryTotals[category] = 0;
  });

  transactions.forEach(transaction => {

    if (transaction.type === 'expense') {
      categoryTotals[transaction.category] += transaction.amount;
    }
  });

  expenseChart.data.datasets[0].data = Object.values(categoryTotals);

  expenseChart.update();
}


// Save to Local Storage
function saveTransactions() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}


// Initial Load
renderTransactions();
updateSummary();
updateChart();