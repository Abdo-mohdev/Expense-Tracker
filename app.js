// ============================================================
// 💸 SPENDLY — Expense Tracker
// ============================================================


// ── ELEMENTS ──
const totalBalanceEl  = document.getElementById('total-balance')
const totalIncomeEl   = document.getElementById('total-income')
const totalExpenseEl  = document.getElementById('total-expense')
const transactionList = document.getElementById('transaction-list')
const emptyState      = document.getElementById('empty-state')
const inputDesc       = document.getElementById('input-desc')
const inputAmount     = document.getElementById('input-amount')
const inputCategory   = document.getElementById('input-category')
const btnAdd          = document.getElementById('btn-add')
const btnClear        = document.getElementById('btn-clear')
const currentDateEl   = document.getElementById('current-date')


// ── DATA ──
let transactions  = []
let currentFilter = 'all'
let currentType   = 'expense'


// ── FUNCTIONS ──
function addTransaction() {
  const desc     = inputDesc.value
  const amount   = Number(inputAmount.value)
  const category = inputCategory.value

  if (desc.trim() === '' || amount <= 0 || category === '') {
    alert('Please fill in all fields with valid data.')
    return
  }

  const transaction = {
    id: Date.now(),
    description: desc,
    amount,
    category,
    type: currentType,
    date: new Date().toISOString()
  }

  transactions.push(transaction)
  saveToStorage()
  renderTransactions()
  updateSummary()

  inputDesc.value    = ''
  inputAmount.value  = ''
  inputCategory.value = ''
}

function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id)
  saveToStorage()
  renderTransactions()
  updateSummary()
}

function clearAll() {
  transactions = []
  saveToStorage()
  renderTransactions()
  updateSummary()
}

function renderTransactions() {
  const filtered = transactions.filter(t =>
    currentFilter === 'all' ? true : t.type === currentFilter
  )

  if (filtered.length === 0) {
    emptyState.classList.remove('hidden')
    transactionList.innerHTML = ''
    return
  }

  emptyState.classList.add('hidden')

  transactionList.innerHTML = filtered.map(t => `
    <li class="transaction-item">
      <div class="transaction-item__icon">${t.category.split(' ')[0]}</div>
      <div class="transaction-item__info">
        <p class="transaction-item__desc">${t.description}</p>
        <p class="transaction-item__meta">${new Date(t.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
      </div>
      <span class="transaction-item__amount ${t.type}">
        ${t.type === 'expense' ? '-' : '+'}$${t.amount.toFixed(2)}
      </span>
      <button class="transaction-item__delete" onclick="deleteTransaction(${t.id})">✕</button>
    </li>
  `).join('')
}

function updateSummary() {
  const totalIncome  = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0)
  const balance      = totalIncome - totalExpense

  totalIncomeEl.textContent  = '$' + totalIncome.toFixed(2)
  totalExpenseEl.textContent = '$' + totalExpense.toFixed(2)
  totalBalanceEl.textContent = '$' + balance.toFixed(2)

  // turn balance red if negative
  totalBalanceEl.style.color = balance < 0 ? '#f66b6b' : '#f0eff5'
}

function saveToStorage() {
  localStorage.setItem('spendly-transactions', JSON.stringify(transactions))
}

function loadFromStorage() {
  const data = localStorage.getItem('spendly-transactions')
  transactions = data ? JSON.parse(data) : []
}


// ── EVENT LISTENERS ──
btnAdd.addEventListener('click', addTransaction)
btnClear.addEventListener('click', clearAll)

document.querySelectorAll('.toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    currentType = btn.dataset.type
    document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('toggle-btn--active'))
    btn.classList.add('toggle-btn--active')
  })
})

document.querySelectorAll('.filter-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    currentFilter = tab.dataset.filter
    document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('filter-tab--active'))
    tab.classList.add('filter-tab--active')
    renderTransactions()
  })
})


// ── INIT ──
currentDateEl.textContent = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
loadFromStorage()
renderTransactions()
updateSummary()