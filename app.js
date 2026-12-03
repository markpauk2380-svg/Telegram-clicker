const tg = window.Telegram.WebApp;
tg.expand();

const user = tg.initDataUnsafe?.user;
if (user) {
  document.getElementById('username').textContent = user.first_name;
  document.getElementById('user-avatar').src = user.photo_url || 'https://via.placeholder.com/40';
}

let balance = 0;
let clicksInSession = 0;
const CLICK_COST = 1;
const TRIGGER_CLICKS = 12;
const SUB_PRICE = 40;

const balanceEl = document.getElementById('balance');
const clickBtn = document.getElementById('click-btn');
const hpFill = document.getElementById('hp-fill');
const hpText = document.getElementById('hp-text');
const bossClickable = document.getElementById('boss-clickable');
const withdrawModal = document.getElementById('withdraw-modal');

function handleHit() {
  balance += CLICK_COST;
  clicksInSession++;
  balanceEl.textContent = balance;
  
  if (tg.HapticFeedback) tg.HapticFeedback.impactOccurred('light');
  
  // Триггер на 12 кликов (смена кнопки на оплату)
  if (clicksInSession >= TRIGGER_CLICKS) {
    clickBtn.textContent = `ОПЛАТИТЬ ${SUB_PRICE} 🌟`;
    clickBtn.classList.add('ready-to-buy');
    clicksInSession = 0;
    
    // Отправляем запрос боту на счет
    tg.sendData(JSON.stringify({ action: 'buy_sub' }));
    tg.close();
  }
  
  // Визуальный эффект полоски HP
  let hp = Math.max(0, 100 - (clicksInSession * 8));
  hpFill.style.width = hp + '%';
  hpText.textContent = hp + '%';
}

clickBtn.addEventListener('click', handleHit);
bossClickable.addEventListener('click', handleHit);

// Вывод средств
document.getElementById('withdraw-btn').addEventListener('click', () => {
  if (balance < 50) {
    if (tg.showAlert) tg.showAlert('Минимальная сумма для вывода — 50 звёзд!');
    return;
  }
  withdrawModal.classList.add('active');
});

document.getElementById('cancel-withdraw').addEventListener('click', () => {
  withdrawModal.classList.remove('active');
});

document.getElementById('confirm-withdraw').addEventListener('click', () => {
  const amount = parseInt(document.getElementById('withdraw-amount').value);
  
  if (isNaN(amount) || amount < 50) {
    if (tg.showAlert) tg.showAlert('Введите сумму от 50!');
    return;
  }
  
  if (amount > balance) {
    if (tg.showAlert) tg.showAlert('Недостаточно средств!');
    return;
  }

  balance -= amount;
  balanceEl.textContent = balance;
  withdrawModal.classList.remove('active');
  
  tg.sendData(JSON.stringify({ action: 'withdraw_request', amount: amount }));
  if (tg.showAlert) tg.showAlert('Заявка на вывод создана!');
});
