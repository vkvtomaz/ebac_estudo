(() => {
  const R = Roulette;
  const el = (id) => document.getElementById(id);
  const money = new Intl.NumberFormat("pt-BR");
  const format = (value) => money.format(value);
  const create = (tag, className, text) => {
    const node = document.createElement(tag);
    node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const initialBalance = 1000;
  const chips = [[10, "#275c54"], [25, "#9d3443"], [50, "#304c80"], [100, "#614571"]];
  const wheel = createWheel(el("wheel"), R);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const narrow = matchMedia("(max-width: 600px)");
  const stakeCells = new Map();
  const chipButtons = new Map();
  const spinButtons = [el("spin"), el("mobile-spin")];
  const history = [];
  const wagers = [];
  let balance = initialBalance;
  let selectedChip = 10;
  let rotation = 0;
  let result = null;
  let rounds = 0;
  let spinning = false;
  let sound = false;
  let audio;

  function place(bet) {
    if (spinning) return;
    if (balance < selectedChip) {
      el("notice").textContent = "Saldo insuficiente para esta ficha.";
      return;
    }
    wagers.push({ id: bet.id, amount: selectedChip });
    balance -= selectedChip;
    el("notice").textContent = "";
    updateBets();
  }

  function addCell(parent, bet, type, position) {
    const button = create("button", "bet-cell " + type);
    button.type = "button";
    if (bet.color) button.dataset.color = bet.color;
    if (position) {
      for (const [axis, value] of Object.entries(position)) {
        button.style.setProperty("--" + axis, String(value));
      }
    }
    const stake = create("span", "stake");
    stake.hidden = true;
    stake.setAttribute("aria-hidden", "true");
    button.append(create("span", "", bet.label), stake);
    button.addEventListener("click", () => place(bet));
    parent.append(button);
    stakeCells.set(bet.id, { button, stake, bet });
  }

  function setupBoard() {
    addCell(el("board"), R.numbers[0], "zero-cell");
    for (let n = 1; n <= 36; n++) {
      const column = Math.floor((n - 1) / 3);
      const row = (n - 1) % 3;
      addCell(el("board"), R.numbers[n], "number-cell", {
        "h-col": column + 2, "h-row": 3 - row, "v-col": row + 1, "v-row": column + 2
      });
    }
    R.columns.forEach((bet, index) => addCell(el("board"), bet, "column-cell", {
      "h-col": 14, "h-row": index + 1, "v-col": 3 - index, "v-row": 14
    }));
    for (const bet of R.dozens) addCell(el("dozens"), bet, "");
    for (const bet of R.outside) addCell(el("ranges"), bet, "");
    for (const [value, color] of chips) {
      const chip = create("button", "chip");
      chip.type = "button";
      chip.setAttribute("aria-label", format(value) + " fichas");
      chip.style.setProperty("--chip", color);
      chip.append(create("span", "", format(value)));
      chip.addEventListener("click", () => {
        selectedChip = value;
        el("notice").textContent = "";
        updateBets();
      });
      el("chips").append(chip);
      chipButtons.set(value, chip);
    }
  }

  function updateBets() {
    const stakes = new Map();
    let total = 0;
    for (const { id, amount } of wagers) {
      total += amount;
      stakes.set(id, (stakes.get(id) ?? 0) + amount);
    }
    for (const [id, { button, stake, bet }] of stakeCells) {
      const amount = stakes.get(id) ?? 0;
      button.disabled = spinning;
      button.classList.toggle("has-stake", amount > 0);
      button.classList.toggle("is-result", !spinning && result !== null && id === "n" + result);
      button.setAttribute("aria-label", amount > 0 ? bet.name + ", " + format(amount) + " fichas apostadas" : bet.name);
      stake.hidden = amount === 0;
      stake.textContent = amount ? format(amount) : "";
    }
    for (const [value, chip] of chipButtons) {
      chip.disabled = spinning;
      chip.setAttribute("aria-pressed", String(value === selectedChip));
    }
    el("balance").textContent = format(balance);
    el("total").textContent = format(total);
    el("undo").disabled = spinning || wagers.length === 0;
    el("clear").disabled = spinning || wagers.length === 0;
    el("reset").disabled = spinning;
    for (const spinButton of spinButtons) {
      spinButton.disabled = spinning;
      spinButton.lastElementChild.textContent = spinning ? "Girando…" : "Girar roleta";
    }
  }

  function updateHistory() {
    el("history").replaceChildren(...history.map((number) => {
      const item = create("li", "history-number", String(number));
      const color = R.color(number);
      item.dataset.color = color;
      item.setAttribute("aria-label", number + ", " + R.colors[color]);
      return item;
    }));
    el("history-empty").hidden = rounds > 0;
    el("round-count").textContent = format(rounds) + (rounds === 1 ? " giro" : " giros");
  }

  function updateResult(number, title, message) {
    el("result").dataset.color = number === null ? "neutral" : R.color(number);
    el("result-number").textContent = number ?? "—";
    el("result-title").textContent = title;
    el("result-caption").textContent = message;
  }

  function playTone(pitch, volume, duration, offset = 0) {
    if (!sound || !audio || audio.state !== "running") return;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime + offset;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(pitch, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(.0001, now + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + duration);
  }

  async function toggleSound() {
    if (!sound) {
      try {
        audio ??= new AudioContext();
        await audio.resume();
        sound = audio.state === "running";
      } catch {
        el("notice").textContent = "Som indisponível neste navegador.";
      }
    } else {
      sound = false;
    }
    el("sound").setAttribute("aria-pressed", String(sound));
    el("sound").lastElementChild.textContent = sound ? "ligado" : "desligado";
  }

  function finish(number, endRotation) {
    rotation = R.mod(endRotation, R.TAU);
    result = number;
    spinning = false;
    rounds++;
    history.unshift(number);
    if (history.length > 12) history.pop();
    const { wagered, returned, change } = R.settlement(wagers, number);
    balance += returned;
    wagers.length = 0;
    const caption = wagered === 0 ? "Giro livre."
      : change > 0 ? "+" + format(change) + " fichas nesta rodada."
      : change < 0 ? "−" + format(-change) + " fichas nesta rodada."
      : "Você recuperou as fichas apostadas.";
    wheel(rotation, { angle: 0, radius: 144 }, number);
    updateResult(number, "Saiu " + number + " · " + R.colors[R.color(number)], caption);
    updateHistory();
    updateBets();
    playTone(returned ? 784 : 440, .05, .4);
    if (returned) playTone(988, .037, .46, .09);
  }

  function spin() {
    if (spinning) return;
    const number = R.randomNumber();
    const startRotation = rotation;
    const endRotation = R.stoppingAngle(rotation, number);
    const startBallAngle = result === null ? .38 : 0;
    const startBallRadius = result === null ? 209 : 144;
    spinning = true;
    el("notice").textContent = "";
    updateBets();
    updateResult(null, "Roleta girando", wagers.length ? "Apostas fechadas." : "Giro livre.");
    if (narrow.matches) el("wheel").scrollIntoView({ block: "start", behavior: "instant" });
    if (motion.matches) {
      setTimeout(() => finish(number, endRotation), 160);
      return;
    }

    const duration = 5400;
    const start = performance.now();
    const catchAt = .87;
    const restAngle = -R.TAU * 7;
    let lastTickTime = 0;
    let tick = 0;

    function animate(now) {
      const t = Math.min(1, (now - start) / duration);
      if (t === 1) {
        finish(number, endRotation);
        return;
      }
      const wheelProgress = 1 - (1 - t) ** 4.6;
      const currentRotation = startRotation + (endRotation - startRotation) * wheelProgress;
      const orbitProgress = Math.min(1, t / catchAt);
      const smoothArrival = 1 - (1 - orbitProgress) ** 2.65;
      let angle = startBallAngle + (restAngle - startBallAngle) * smoothArrival;
      if (t >= catchAt) {
        const lock = (t - catchAt) / (1 - catchAt);
        angle += (currentRotation - endRotation) * Math.sin(lock * Math.PI / 2);
      }
      const rise = Math.min(1, t / .12);
      const track = startBallRadius + (210 - startBallRadius) * (1 - (1 - rise) ** 3);
      const drop = Math.max(0, Math.min(1, (t - .65) / .27));
      const fall = drop * drop * (3 - 2 * drop);
      const bounce = Math.sin(drop * 5 * Math.PI) * 7 * Math.sin(drop * Math.PI);
      const radius = track + (144 - track) * fall + bounce;
      wheel(currentRotation, { angle, radius });
      const nextTick = Math.floor((currentRotation - angle) / R.step);
      if (nextTick !== tick && now - lastTickTime > 46 && t < .94) {
        tick = nextTick;
        lastTickTime = now;
        playTone(580 + (tick % 5) * 65, .023, .035);
      }
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  function reset() {
    if (spinning) return;
    balance = initialBalance;
    selectedChip = 10;
    rotation = 0;
    result = null;
    rounds = 0;
    wagers.length = 0;
    history.length = 0;
    el("notice").textContent = "Mesa reiniciada.";
    updateResult(null, "Pronta para girar", "Aposte na mesa ou gire livremente.");
    updateHistory();
    updateBets();
    wheel(0, { angle: .38, radius: 209 });
  }

  el("undo").addEventListener("click", () => {
    if (!wagers.length || spinning) return;
    balance += wagers.pop().amount;
    el("notice").textContent = "";
    updateBets();
  });
  el("clear").addEventListener("click", () => {
    if (spinning) return;
    balance += wagers.reduce((sum, entry) => sum + entry.amount, 0);
    wagers.length = 0;
    el("notice").textContent = "";
    updateBets();
  });
  el("show-rules").addEventListener("click", () => el("rules").showModal());
  el("sound").addEventListener("click", toggleSound);
  el("reset").addEventListener("click", reset);
  for (const button of spinButtons) button.addEventListener("click", spin);

  setupBoard();
  updateBets();
  wheel(0, { angle: .38, radius: 209 });
})();
