// --- DOM Elements ---
const balanceEl = document.getElementById('balance');
const moneyPlusEl = document.getElementById('money-plus');
const moneyMinusEl = document.getElementById('money-minus');
const listEl = document.getElementById('transaction-list');
const formEl = document.getElementById('transaction-form');
const textInput = document.getElementById('text');
const amountInput = document.getElementById('amount');

// --- 1. Load Data from LocalStorage ---
// Retrieve stored data string and parse it back to an array. If empty, load an empty array.
const localStorageTransactions = JSON.parse(localStorage.getItem('transactions'));
let transactions = localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

// --- 2. Update Local Storage Utility ---
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// --- 3. Add New Transaction Logic ---
function addTransaction(event) {
    event.preventDefault(); // Stop standard form reload

    // Create a transaction object structure
    const transaction = {
        id: generateID(),
        text: textInput.value,
        amount: parseFloat(amountInput.value) // Ensure value is a clean decimal number
    };

    // Push into our tracked state array
    transactions.push(transaction);

    // Update frontend view and local storage state
    addTransactionDOM(transaction);
    updateValues();
    updateLocalStorage();

    // Clear inputs out completely
    textInput.value = '';
    amountInput.value = '';
}

// Helper to generate unique ID numbers
function generateID() {
    return Math.floor(Math.random() * 100000000);
}

// --- 4. Render Transaction Item inside DOM List ---
function addTransactionDOM(transaction) {
    // Determine sign state
    const sign = transaction.amount < 0 ? '-' : '+';
    const itemClass = transaction.amount < 0 ? 'minus' : 'plus';

    // Create container li node
    const li = document.createElement('li');
    li.classList.add(itemClass);

    // Inject matching clean layout structural content
    li.innerHTML = `
        <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">X</button>
        ${transaction.text} <span>${sign}₹${Math.abs(transaction.amount).toFixed(2)}</span>
    `;

    listEl.appendChild(li);
}

// --- 5. Recalculate Balance, Income & Expense Values ---
function updateValues() {
    // Extract array of all numbers out from the transaction objects
    const amounts = transactions.map(t => t.amount);

    // Calculate overall absolute total balance
    const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);

    // Filter positive amounts and calculate total income
    const income = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => (acc += item), 0)
        .toFixed(2);

    // Filter negative amounts and calculate total expenses
    const expense = (
        amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1
    ).toFixed(2);

    // Update Text inside DOM panels safely
    balanceEl.textContent = `₹${total}`;
    moneyPlusEl.textContent = `+₹${income}`;
    moneyMinusEl.textContent = `-₹${expense}`;
}

// --- 6. Delete Transaction Logic ---
function deleteTransaction(id) {
    // Keep everything EXCEPT the chosen ID inside state
    transactions = transactions.filter(t => t.id !== id);

    // Synchronize local cache and reboot display systems
    updateLocalStorage();
    init();
}

// --- 7. Application Initialization Hook ---
function init() {
    listEl.innerHTML = ''; // Wipe out existing children elements
    transactions.forEach(addTransactionDOM); // Iteratively re-render from base array
    updateValues(); // Refresh calculation blocks
}

// Start up dashboard systems immediately on load
init();

// Hook event listener directly onto standard form submission events
formEl.addEventListener('submit', addTransaction);