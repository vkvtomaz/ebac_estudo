const Roulette = (() => {
  const TAU = Math.PI * 2;
  const order = Object.freeze([0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26]);
  const reds = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  const colors = { red: "Vermelho", black: "Preto", green: "Verde" };
  const step = TAU / order.length;
  const color = (n) => n === 0 ? "green" : reds.has(n) ? "red" : "black";
  const mod = (value, divisor) => ((value % divisor) + divisor) % divisor;
  const numbers = Array.from({ length: 37 }, (_, n) => ({
    id: "n" + n, label: String(n), name: "Número " + n, color: color(n), factor: 36, wins: (result) => result === n
  }));
  const columns = [3, 2, 1].map((n) => ({
    id: "c" + n, label: "2:1", name: "Coluna " + n, factor: 3,
    wins: (result) => result > 0 && (result - 1) % 3 + 1 === n
  }));
  const dozens = [1, 2, 3].map((n) => ({
    id: "d" + n, label: n + "ª dúzia", name: n + "ª dúzia", factor: 3,
    wins: (result) => result > (n - 1) * 12 && result <= n * 12
  }));
  const outside = [
    { id: "low", label: "1–18", wins: (n) => n >= 1 && n <= 18 },
    { id: "even", label: "Par", wins: (n) => n !== 0 && n % 2 === 0 },
    { id: "red", label: "Vermelho", color: "red", wins: (n) => reds.has(n) },
    { id: "black", label: "Preto", color: "black", wins: (n) => n !== 0 && !reds.has(n) },
    { id: "odd", label: "Ímpar", wins: (n) => n % 2 !== 0 },
    { id: "high", label: "19–36", wins: (n) => n >= 19 && n <= 36 }
  ].map((bet) => ({ ...bet, name: bet.label, factor: 2 }));
  const byId = new Map([...numbers, ...columns, ...dozens, ...outside].map((bet) => [bet.id, bet]));

  function randomNumber(cryptoSource = globalThis.crypto) {
    const draw = new Uint32Array(1);
    const maximum = 2 ** 32 - (2 ** 32 % order.length);
    do {
      cryptoSource.getRandomValues(draw);
    } while (draw[0] >= maximum);
    return draw[0] % order.length;
  }

  function settlement(wagers, result) {
    let wagered = 0;
    let returned = 0;
    for (const { id, amount } of wagers) {
      const bet = byId.get(id);
      wagered += amount;
      if (bet.wins(result)) returned += amount * bet.factor;
    }
    return { wagered, returned, change: returned - wagered };
  }

  function stoppingAngle(start, result) {
    const target = -order.indexOf(result) * step;
    return start + 4 * TAU + mod(target - start, TAU);
  }

  return { TAU, step, order, colors, color, mod, numbers, columns, dozens, outside, randomNumber, settlement, stoppingAngle };
})();
if (typeof module !== "undefined" && module.exports) module.exports = Roulette;
