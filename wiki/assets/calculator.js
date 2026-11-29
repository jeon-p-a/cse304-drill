/* OS 계산기. file:// 용 classic script; 문제/정답 데이터와 독립적이다. */
(function () {
  "use strict";
  const LIMIT = 4096;
  const precedence = { "|": 1, "&": 2, "<<": 3, ">>": 3, "+": 4, "-": 4, "*": 5, "/": 5, "%": 5, "^": 7, "**": 7 };
  const fail = (message) => { throw new Error(message); };
  const bits = (n) => (n < 0n ? -n : n).toString(2).length;
  function checked(n) {
    if (typeof n === "bigint") {
      if (bits(n) > LIMIT) fail("정수 결과는 4096비트 이내여야 합니다.");
    } else if (!Number.isFinite(n)) fail("유한한 실수로 계산할 수 없습니다.");
    return n;
  }
  function integer(n) {
    if (typeof n === "bigint") return n;
    if (!Number.isSafeInteger(n)) fail("비트 연산에는 정확한 정수가 필요합니다.");
    return BigInt(n);
  }
  function apply(op, a, b) {
    if (op === "&" || op === "|" || op === "<<" || op === ">>") {
      a = integer(a); b = integer(b);
      if (op === "&") return a & b;
      if (op === "|") return a | b;
      if (b < 0n || b > BigInt(LIMIT)) fail("shift 수는 0~4096 정수여야 합니다.");
      return checked(op === "<<" ? a << b : a >> b);
    }
    if ((op === "/" || op === "%") && (b === 0n || b === 0)) fail("0으로 나눌 수 없습니다.");
    if (op === "^" || op === "**") {
      if (typeof a === "bigint" && typeof b === "bigint" && b >= 0n) {
        if (b > BigInt(LIMIT) || bits(a) * Number(b) > LIMIT * 2) fail("거듭제곱이 너무 큽니다.");
        return checked(a ** b);
      }
      return checked(Number(a) ** Number(b));
    }
    if (typeof a === "bigint" && typeof b === "bigint") {
      if (op === "+") return checked(a + b);
      if (op === "-") return checked(a - b);
      if (op === "*") return checked(a * b);
      if (op === "%") return a % b;
      if (a % b === 0n) return a / b;
    }
    a = Number(a); b = Number(b);
    return checked(op === "+" ? a + b : op === "-" ? a - b : op === "*" ? a * b : op === "%" ? a % b : a / b);
  }
  function logarithm(n) {
    if (n <= 0) fail("log2에는 양수가 필요합니다.");
    if (typeof n === "bigint") {
      const width = bits(n);
      if ((n & (n - 1n)) === 0n) return BigInt(width - 1);
      // 큰 정수를 먼저 Number로 바꾸면 Infinity가 될 수 있다.
      const shift = Math.max(0, width - 53);
      return Math.log2(Number(n >> BigInt(shift))) + shift;
    }
    return Math.log2(n);
  }
  function calculate(source) {
    if (typeof source !== "string" || source.length > 512) fail("계산식은 512자 이내로 입력하세요.");
    const tokens = [];
    let pos = 0;
    while (pos < source.length) {
      if (/\s/.test(source[pos])) { pos++; continue; }
      const tail = source.slice(pos);
      const number = /^(0x[0-9a-f]+|0b[01]+|(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)([kmg](?:b)?)?/i.exec(tail);
      if (number) {
        const raw = number[1];
        let n = /^0[xb]/i.test(raw) || !/[.e]/i.test(raw) ? BigInt(raw) : Number(raw);
        if (number[2]) {
          const scale = 1n << BigInt({ k: 10, m: 20, g: 30 }[number[2][0].toLowerCase()]);
          n = typeof n === "bigint" ? n * scale : n * Number(scale);
        }
        tokens.push(checked(n)); pos += number[0].length; continue;
      }
      const op = /^(log2|\*\*|<<|>>|[+\-*/%^&|()])/.exec(tail);
      if (!op) fail("알 수 없는 입력입니다: " + tail.slice(0, 12));
      tokens.push(op[0]); pos += op[0].length;
    }
    let at = 0;
    function close() {
      if (tokens[at++] !== ")") fail("닫는 괄호가 필요합니다.");
    }
    function expression(min = 1) {
      const token = tokens[at++];
      let left;
      if (typeof token === "bigint" || typeof token === "number") left = token;
      else if (token === "+" || token === "-") {
        left = expression(6);
        if (token === "-") left = -left;
      } else if (token === "(") { left = expression(); close(); }
      else if (token === "log2") {
        if (tokens[at++] !== "(") fail("log2(계산식) 형식으로 입력하세요.");
        left = logarithm(expression()); close();
      } else fail("숫자 또는 괄호 안의 계산식이 필요합니다.");
      while (typeof tokens[at] === "string" && (precedence[tokens[at]] || 0) >= min) {
        const op = tokens[at++], rank = precedence[op];
        left = apply(op, left, expression(rank + (op === "^" || op === "**" ? 0 : 1)));
      }
      return checked(left);
    }
    const result = expression();
    if (at !== tokens.length) fail("연산자가 없거나 괄호가 맞지 않습니다.");
    return result;
  }
  function format(n) {
    const big = typeof n === "bigint", magnitude = n < 0 ? -n : n, sign = n < 0 ? "-" : "";
    const lines = [
      "10진: " + String(n) + (big ? "" : " (실수·근삿값)"),
      "16진: " + sign + "0x" + magnitude.toString(16),
      "2진: " + sign + "0b" + magnitude.toString(2)
    ];
    let power = null;
    if (big && n > 0n && (n & (n - 1n)) === 0n) power = bits(n) - 1;
    if (!big && n > 0) {
      const p = Math.log2(n);
      if (Number.isInteger(p) && 2 ** p === n) power = p;
    }
    if (power !== null) {
      const unit = power >= 30 ? [30, "GB"] : power >= 20 ? [20, "MB"] : [10, "KB"];
      const amount = big && power >= unit[0] ? String(n >> BigInt(unit[0])) : String(Number(n) / 2 ** unit[0]);
      lines.push("= 2^" + power + " · " + amount + " " + unit[1]);
    }
    return lines.join("\n");
  }
  globalThis.WikiCalc = Object.freeze({ calculate, format });
})();
