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
const starBoss = document.getElementById('star-boss');
const clickBtn = document.getElementById('click-btn');
const hpFill = document.getElementById('hp-fill');

function handleHit() {
  balance += CLICK_COST;
  clicksInSession++;
  balanceEl.textContent = balance;
  
  tg.HapticFeedback.impactOccurred('light');
  
  if (clicksInSession >= TRIGGER_CLICKS) {
    clickBtn.textContent = `ОПЛАТИТЬ ${SUB_PRICE} 🌟`;
    clickBtn.style.background = 'linear-gradient(45deg, #00e5ff, #007bff)';
    clicksInSession = 0;
    
    // Триггер покупки
    tg.showPopup({
      title: 'Покупка',
      message: `Оформить подписку за ${SUB_PRICE} звёзд?`,
      buttons: [{id: 'buy', type: 'default', text: 'Оплатить'}, {id: 'cancel', type: 'cancel'}]
    }, (id) => {
      if (id === 'buy') {
        tg.sendData(JSON.stringify({ action: 'buy_sub' }));
        tg.close();
      }
    });
  }
  
  let hp = Math.max(0, 100 - (clicksInSession * 8));
  hpFill.style.width = hp + '%';
}

clickBtn.addEventListener('click', handleHit);
starBoss.addEventListener('click', handleHit);

// Кнопка вывода (если добавишь её)
// tg.sendData(JSON.stringify({ action: 'withdraw_request', amount: 50 }));
