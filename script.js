const STORAGE_KEYS = {
  BALANCE: "kazikazan.balance",
};

const AD_REWARD = 50;

const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

class ScratchGame {
  constructor() {
    this.tickets = [
      {
        id: "ticket-100",
        name: "100 TL'lik Kart",
        price: 100,
        winChance: 0.15,
        prizeMultiplier: 8,
        fillerMultipliers: [0.5, 1, 1.5, 2.5, 4],
      },
      {
        id: "ticket-300",
        name: "300 TL'lik Kart",
        price: 300,
        winChance: 0.1,
        prizeMultiplier: 7,
        fillerMultipliers: [0.5, 1, 1.5, 2.5, 4.5],
      },
      {
        id: "ticket-600",
        name: "600 TL'lik Kart",
        price: 600,
        winChance: 0.07,
        prizeMultiplier: 6,
        fillerMultipliers: [0.5, 1, 1.8, 2.8, 4.2],
      },
      {
        id: "ticket-800",
        name: "800 TL'lik Kart",
        price: 800,
        winChance: 0.05,
        prizeMultiplier: 6.5,
        fillerMultipliers: [0.5, 1, 1.75, 3, 4.5],
      },
      {
        id: "ticket-10000",
        name: "10.000 TL'lik Kart",
        price: 10000,
        winChance: 0.02,
        prizeMultiplier: 5,
        fillerMultipliers: [0.1, 0.25, 0.5, 0.85, 1.5, 2.5],
      },
    ];

    this.state = {
      balance: 0,
      adPlaying: false,
      activeCard: null,
      adTimer: null,
    };

    this.dom = {};

    this.init();
  }

  init() {
    this.cacheDom();
    this.loadBalance();
    this.updateBalanceDisplay();
    this.renderTickets();
    this.bindEvents();
    this.renderEmptyBoard();
  }

  cacheDom() {
    this.dom.balanceAmount = document.getElementById("balanceAmount");
    this.dom.ticketList = document.getElementById("ticketList");
    this.dom.board = document.getElementById("scratchBoard");
    this.dom.boardMessage = document.getElementById("boardMessage");
    this.dom.currentTicketTitle = document.getElementById("currentTicketTitle");
    this.dom.currentTicketInfo = document.getElementById("currentTicketInfo");
    this.dom.watchAdBtn = document.getElementById("watchAdBtn");
    this.dom.adLoading = document.getElementById("adLoading");
    this.dom.adCountdown = document.getElementById("adCountdown");
    this.dom.resetBtn = document.getElementById("resetBtn");
    this.dom.toastContainer = document.getElementById("toastContainer");
  }

  bindEvents() {
    this.dom.watchAdBtn.addEventListener("click", () => this.handleWatchAd());
    this.dom.resetBtn.addEventListener("click", () => this.handleReset());

    this.dom.ticketList.addEventListener("click", (event) => {
      const button = event.target.closest(".buy-button");
      if (!button) return;
      const ticketId = button.dataset.ticketId;
      this.handleBuyTicket(ticketId);
    });

    this.dom.board.addEventListener("click", (event) => {
      const cell = event.target.closest(".scratch-cell");
      if (!cell || !this.state.activeCard) return;
      const index = Number(cell.dataset.index);
      this.scratchCell(index, cell);
    });

    this.dom.board.addEventListener("keydown", (event) => {
      if (!this.state.activeCard) return;
      const cell = event.target.closest(".scratch-cell");
      if (!cell) return;
      const index = Number(cell.dataset.index);
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        this.scratchCell(index, cell);
      }
    });
  }

  loadBalance() {
    const stored = localStorage.getItem(STORAGE_KEYS.BALANCE);
    if (stored) {
      const value = Number(stored);
      this.state.balance = Number.isFinite(value) ? value : 0;
    }
  }

  persistBalance() {
    localStorage.setItem(STORAGE_KEYS.BALANCE, String(this.state.balance));
  }

  updateBalanceDisplay(animate = false) {
    this.dom.balanceAmount.textContent = `${this.formatCurrency(this.state.balance)}`;
    if (animate) {
      this.dom.balanceAmount.classList.add("pulse");
      setTimeout(() => this.dom.balanceAmount.classList.remove("pulse"), 600);
    }
  }

  renderTickets() {
    this.dom.ticketList.innerHTML = "";
    this.tickets.forEach((ticket) => {
      const potentialPrize = this.calculatePrize(ticket);
      const item = document.createElement("div");
      item.className = "ticket-item";
      item.dataset.ticketId = ticket.id;

      item.innerHTML = `
        <div class="ticket-info">
          <div class="ticket-price">${ticket.name}</div>
          <div class="ticket-chance">Kazanma Şansı: %${(ticket.winChance * 100).toFixed(0)}</div>
          <div class="ticket-chance">Olası Ödül: <strong>${this.formatCurrency(potentialPrize)}</strong></div>
        </div>
        <button class="buy-button" data-ticket-id="${ticket.id}">
          ${this.formatCurrency(ticket.price)}
        </button>
      `;

      this.dom.ticketList.appendChild(item);
    });
  }

  handleWatchAd() {
    if (this.state.adPlaying) return;

    this.state.adPlaying = true;
    this.dom.watchAdBtn.disabled = true;
    this.dom.adLoading.classList.remove("hidden");

    let remaining = 5;
    this.dom.adCountdown.textContent = `${remaining}`;

    this.state.adTimer = setInterval(() => {
      remaining -= 1;
      this.dom.adCountdown.textContent = `${remaining}`;

      if (remaining <= 0) {
        clearInterval(this.state.adTimer);
        this.state.adTimer = null;
        this.onAdFinished();
      }
    }, 1000);
  }

  onAdFinished() {
    this.state.adPlaying = false;
    this.dom.watchAdBtn.disabled = false;
    this.dom.adLoading.classList.add("hidden");
    this.dom.adCountdown.textContent = "5";

    this.addBalance(AD_REWARD);
    this.showToast(`Tebrikler! Reklamdan ${this.formatCurrency(AD_REWARD)} kazandınız! 🎉`, "success");
  }

  stopAdCountdown() {
    if (this.state.adTimer) {
      clearInterval(this.state.adTimer);
      this.state.adTimer = null;
    }
    this.state.adPlaying = false;
    this.dom.watchAdBtn.disabled = false;
    this.dom.adLoading.classList.add("hidden");
    this.dom.adCountdown.textContent = "5";
  }

  handleBuyTicket(ticketId) {
    const ticket = this.tickets.find((item) => item.id === ticketId);
    if (!ticket) return;

    if (this.state.balance < ticket.price) {
      this.showToast("Yetersiz bakiye! Reklam izleyerek gelir elde edebilirsin.", "error");
      return;
    }

    this.deductBalance(ticket.price);

    const card = this.generateCard(ticket);
    this.state.activeCard = card;

    this.renderCard(card);
    this.showBoardMessage("", "");
    this.showToast(`${ticket.name} satın alındı! Kartı kazımaya başla.`, "success");
  }

  generateCard(ticket) {
    const prize = this.calculatePrize(ticket);
    const fillerValues = this.buildFillerValues(ticket, prize);
    const isWinning = Math.random() < ticket.winChance;

    if (isWinning) {
      const winningLine = this.randomWinningLine();
      const board = this.createWinningBoard(winningLine, prize, fillerValues);
      return {
        ticket,
        prize,
        board,
        isWinning: true,
        winningLine,
        scratched: new Set(),
        resolved: false,
      };
    }

    const board = this.createLosingBoard(fillerValues, prize);
    return {
      ticket,
      prize,
      board,
      isWinning: false,
      winningLine: null,
      scratched: new Set(),
      resolved: false,
    };
  }

  buildFillerValues(ticket, prize) {
    const values = new Set();
    values.add(ticket.price);

    ticket.fillerMultipliers.forEach((multiplier) => {
      const amount = Math.max(10, Math.round((ticket.price * multiplier) / 10) * 10);
      if (amount > 0 && amount !== prize) {
        values.add(amount);
      }
    });

    const halfPrize = Math.max(10, Math.round(prize / 2 / 10) * 10);
    if (halfPrize !== prize) {
      values.add(halfPrize);
    }

    return Array.from(values);
  }

  randomWinningLine() {
    const index = Math.floor(Math.random() * WIN_LINES.length);
    return WIN_LINES[index];
  }

  createWinningBoard(winningLine, prize, fillerValues) {
    const board = new Array(9).fill(null);
    winningLine.forEach((idx) => {
      board[idx] = prize;
    });

    let attempts = 0;
    while (true) {
      attempts += 1;
      for (let i = 0; i < board.length; i += 1) {
        if (board[i] === null) {
          board[i] = this.randomFromArray(fillerValues);
        }
      }

      if (!this.hasAdditionalWinningLine(board, winningLine)) {
        break;
      }

      if (attempts > 100) {
        break;
      }

      for (let i = 0; i < board.length; i += 1) {
        if (!winningLine.includes(i)) {
          board[i] = null;
        }
      }
    }

    return board;
  }

  createLosingBoard(fillerValues, prize) {
    const pool = [...fillerValues, prize];
    let board = [];
    let attempts = 0;

    do {
      attempts += 1;
      board = Array.from({ length: 9 }, () => this.randomFromArray(pool));
      if (attempts > 150) {
        // degrade gracefully
        for (let i = 0; i < WIN_LINES.length; i += 1) {
          const [a, b, c] = WIN_LINES[i];
          if (board[a] === board[b] && board[b] === board[c]) {
            const alternatives = fillerValues.filter((val) => val !== board[a]);
            board[c] = this.randomFromArray(alternatives.length ? alternatives : fillerValues);
          }
        }
        break;
      }
    } while (this.hasAnyWinningLine(board));

    return board;
  }

  hasAdditionalWinningLine(board, mainLine) {
    return WIN_LINES.some((line) => {
      const [a, b, c] = line;
      const sameValue = board[a] === board[b] && board[b] === board[c];
      if (!sameValue) return false;
      const isMainLine = mainLine.includes(a) && mainLine.includes(b) && mainLine.includes(c);
      return !isMainLine;
    });
  }

  hasAnyWinningLine(board) {
    return WIN_LINES.some(([a, b, c]) => board[a] === board[b] && board[b] === board[c]);
  }

  renderCard(card) {
    this.dom.board.classList.remove("disabled");
    this.dom.board.innerHTML = "";

    this.dom.currentTicketTitle.textContent = card.ticket.name;
    this.dom.currentTicketInfo.textContent = "3 aynı değeri bul, ödülü kap!";

    card.board.forEach((value, index) => {
      const cell = document.createElement("div");
      cell.className = "scratch-cell";
      cell.dataset.index = String(index);
      cell.setAttribute("role", "button");
      cell.setAttribute("tabindex", "0");
      cell.innerHTML = `
        <div class="cell-value">${this.formatCurrency(value)}</div>
        <div class="cell-overlay"></div>
      `;
      this.dom.board.appendChild(cell);
    });
  }

  renderEmptyBoard() {
    this.dom.board.classList.add("disabled");
    this.dom.board.innerHTML = `
      <div class="empty-board">
        <div class="empty-icon">🎟️</div>
        <p>Henüz bir kart satın almadın.</p>
        <span>Şansını denemek için sol taraftan kart seç.</span>
      </div>
    `;
    this.dom.currentTicketTitle.textContent = "Bir kart seç";
    this.dom.currentTicketInfo.textContent = "Başlamak için bir kazı kazan kartı satın al.";
  }

  scratchCell(index, cellElement) {
    const card = this.state.activeCard;
    if (!card) return;
    if (card.scratched.has(index)) return;

    card.scratched.add(index);
    cellElement.classList.add("scratched");

    this.evaluateBoard(card);
  }

  evaluateBoard(card) {
    if (card.resolved) return;

    for (const line of WIN_LINES) {
      if (!line.every((idx) => card.scratched.has(idx))) {
        continue;
      }

      const [a, b, c] = line;
      const sameValue = card.board[a] === card.board[b] && card.board[b] === card.board[c];
      if (sameValue) {
        this.handleWin(card, line);
        return;
      }
    }

    if (card.scratched.size === card.board.length) {
      this.handleLoss(card);
    }
  }

  handleWin(card, winningLine) {
    card.resolved = true;

    this.highlightWinningCells(winningLine);
    this.addBalance(card.prize);

    this.showBoardMessage(
      "win",
      `
        <div style="font-size: 2.25rem; margin-bottom: 0.5rem;">🎉</div>
        <div style="font-size: 1.2rem; margin-bottom: 0.25rem;">Tebrikler! Kazandın!</div>
        <div style="font-size: 1rem;">+${this.formatCurrency(card.prize)}</div>
      `
    );

    this.showToast(`Harika! ${this.formatCurrency(card.prize)} kazandın!`, "success");
  }

  handleLoss(card) {
    card.resolved = true;
    this.showBoardMessage(
      "lose",
      `
        <div style="font-size: 2.25rem; margin-bottom: 0.5rem;">😔</div>
        <div style="font-size: 1.1rem; margin-bottom: 0.25rem;">Bu sefer olmadı.</div>
        <div style="font-size: 0.95rem;">Bir sonraki kartta şansın dönebilir!</div>
      `
    );

    this.showToast("Bu karttan ödül çıkmadı. Tekrar dene!", "warning");
  }

  highlightWinningCells(line) {
    line.forEach((idx) => {
      const cell = this.dom.board.querySelector(`.scratch-cell[data-index="${idx}"]`);
      if (cell) {
        cell.classList.add("win");
      }
    });
  }

  showBoardMessage(type, content) {
    const baseClass = "board-message";
    this.dom.boardMessage.className = baseClass;
    if (type) {
      this.dom.boardMessage.classList.add(type);
    }

    if (content) {
      this.dom.boardMessage.classList.add("show");
      this.dom.boardMessage.innerHTML = content;
    } else {
      this.dom.boardMessage.textContent = "";
    }
  }

  addBalance(amount) {
    this.state.balance += amount;
    this.persistBalance();
    this.updateBalanceDisplay(true);
  }

  deductBalance(amount) {
    this.state.balance = Math.max(0, this.state.balance - amount);
    this.persistBalance();
    this.updateBalanceDisplay(true);
  }

  calculatePrize(ticket) {
    return Math.max(10, Math.round((ticket.price * ticket.prizeMultiplier) / 10) * 10);
  }

  randomFromArray(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  formatCurrency(value) {
    return `${value.toLocaleString("tr-TR")} TL`;
  }

  handleReset() {
    const confirmed = window.confirm(
      "Tüm verileriniz silinecek ve bakiyeniz 0'a dönecek. Emin misiniz?"
    );

    if (!confirmed) return;

    this.state.balance = 0;
    this.persistBalance();
    this.updateBalanceDisplay();

    localStorage.removeItem(STORAGE_KEYS.BALANCE);

    if (this.state.adPlaying) {
      this.stopAdCountdown();
    }

    this.state.activeCard = null;
    this.renderEmptyBoard();
    this.showBoardMessage("", "");
    this.showToast("Oyun sıfırlandı. Yeni bir başlangıç!", "success");
  }

  showToast(message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    const icons = {
      success: "🎉",
      error: "⚠️",
      warning: "💡",
    };

    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || "ℹ️"}</div>
      <div class="toast-message">${message}</div>
    `;

    this.dom.toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.animation = "toastIn 0.3s ease reverse";
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }
}

document.addEventListener("DOMContentLoaded", () => {
  new ScratchGame();
});
