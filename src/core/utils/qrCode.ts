/**
 * Small QR code generator (no library). Byte mode, error correction level M,
 * versions 1-10 (up to 213 bytes of text, enough for a verify link).
 * qrMatrix('https://...') -> boolean[][]  (true = dark module)
 */

// Index = version. Error-correction codewords per block (level M)
const EC_PER_BLOCK = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26];
// Index = version. [blockCount, dataCodewordsPerBlock] groups (level M)
const BLOCKS: [number, number][][] = [
  [],
  [[1, 16]],
  [[1, 28]],
  [[1, 44]],
  [[2, 32]],
  [[2, 43]],
  [[4, 27]],
  [[4, 31]],
  [[2, 38], [2, 39]],
  [[3, 36], [2, 37]],
  [[4, 43], [1, 44]],
];
const ALIGN: number[][] = [[], [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

// ---- Reed-Solomon over GF(256) ----
const EXP: number[] = [];
const LOG: number[] = new Array(256).fill(0);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x <<= 1;
    if (x & 0x100) {
      x ^= 0x11d;
    }
  }
  for (let i = 255; i < 512; i++) {
    EXP[i] = EXP[i - 255];
  }
})();
const mul = (a: number, b: number) => (a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]]);

const rsDivisor = (degree: number) => {
  const r = new Array(degree).fill(0);
  r[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < degree; j++) {
      r[j] = mul(r[j], root);
      if (j + 1 < degree) {
        r[j] ^= r[j + 1];
      }
    }
    root = mul(root, 2);
  }
  return r;
};

const rsRemainder = (data: number[], divisor: number[]) => {
  const r: number[] = new Array(divisor.length).fill(0);
  for (const b of data) {
    const factor = b ^ (r.shift() as number);
    r.push(0);
    divisor.forEach((c, i) => {
      r[i] ^= mul(c, factor);
    });
  }
  return r;
};

const toUtf8 = (text: string) => {
  const bytes: number[] = [];
  const encoded = unescape(encodeURIComponent(text));
  for (let i = 0; i < encoded.length; i++) {
    bytes.push(encoded.charCodeAt(i));
  }
  return bytes;
};

const dataCapacity = (v: number) => BLOCKS[v].reduce((s, [n, d]) => s + n * d, 0);

/** Text -> data + error-correction codewords, interleaved */
const buildCodewords = (bytes: number[], version: number) => {
  const bits: number[] = [];
  const push = (value: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((value >>> i) & 1);
    }
  };
  push(0b0100, 4);
  push(bytes.length, version <= 9 ? 8 : 16);
  bytes.forEach(b => push(b, 8));

  const capacityBits = dataCapacity(version) * 8;
  push(0, Math.min(4, capacityBits - bits.length));
  while (bits.length % 8 !== 0) {
    bits.push(0);
  }
  const data: number[] = [];
  for (let i = 0; i < bits.length; i += 8) {
    data.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  }
  for (let pad = 0xec; data.length < dataCapacity(version); pad ^= 0xec ^ 0x11) {
    data.push(pad);
  }

  const divisor = rsDivisor(EC_PER_BLOCK[version]);
  const dataBlocks: number[][] = [];
  const ecBlocks: number[][] = [];
  let offset = 0;
  BLOCKS[version].forEach(([count, size]) => {
    for (let i = 0; i < count; i++) {
      const block = data.slice(offset, offset + size);
      offset += size;
      dataBlocks.push(block);
      ecBlocks.push(rsRemainder(block, divisor));
    }
  });

  const out: number[] = [];
  const longest = Math.max(...dataBlocks.map(b => b.length));
  for (let i = 0; i < longest; i++) {
    dataBlocks.forEach(b => {
      if (i < b.length) {
        out.push(b[i]);
      }
    });
  }
  for (let i = 0; i < EC_PER_BLOCK[version]; i++) {
    ecBlocks.forEach(b => out.push(b[i]));
  }
  return out;
};

const bit = (value: number, i: number) => ((value >>> i) & 1) !== 0;

const MASKS: ((x: number, y: number) => boolean)[] = [
  (x, y) => (x + y) % 2 === 0,
  (_x, y) => y % 2 === 0,
  x => x % 3 === 0,
  (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
  (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
  (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];

/** 15 format bits for error level M (bits 00) and a mask (exported for testing) */
export const formatBits = (mask: number) => {
  const data = mask; // level M = 0b00 in the top two bits
  let rem = data;
  for (let i = 0; i < 10; i++) {
    rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  }
  return ((data << 10) | rem) ^ 0x5412;
};

const penalty = (m: boolean[][]) => {
  const n = m.length;
  let result = 0;

  // Runs of 5+ same-colour modules, and finder-like 1:1:3:1:1 patterns (rows and columns)
  const line = (get: (i: number) => boolean) => {
    let run = 1;
    for (let i = 1; i < n; i++) {
      if (get(i) === get(i - 1)) {
        run++;
        if (run === 5) {
          result += 3;
        } else if (run > 5) {
          result += 1;
        }
      } else {
        run = 1;
      }
    }
    for (let i = 0; i + 11 <= n; i++) {
      const a = [1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0];
      const b = [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1];
      let ma = true;
      let mb = true;
      for (let k = 0; k < 11; k++) {
        const v = get(i + k) ? 1 : 0;
        ma = ma && v === a[k];
        mb = mb && v === b[k];
      }
      if (ma) {
        result += 40;
      }
      if (mb) {
        result += 40;
      }
    }
  };
  for (let y = 0; y < n; y++) {
    line(i => m[y][i]);
  }
  for (let x = 0; x < n; x++) {
    line(i => m[i][x]);
  }

  // 2x2 blocks
  for (let y = 0; y < n - 1; y++) {
    for (let x = 0; x < n - 1; x++) {
      const c = m[y][x];
      if (c === m[y][x + 1] && c === m[y + 1][x] && c === m[y + 1][x + 1]) {
        result += 3;
      }
    }
  }

  // Dark / light balance
  let dark = 0;
  m.forEach(row => row.forEach(c => (dark += c ? 1 : 0)));
  const total = n * n;
  result += (Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10;
  return result;
};

export const qrMatrix = (text: string): boolean[][] => {
  const bytes = toUtf8(text);
  let version = 1;
  while (version <= 10 && bytes.length + (version <= 9 ? 2 : 3) > dataCapacity(version)) {
    version++;
  }
  if (version > 10) {
    throw new Error('QR text too long');
  }

  const size = version * 4 + 17;
  const modules: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false));
  const isFn: boolean[][] = Array.from({ length: size }, () => new Array(size).fill(false));
  const setFn = (x: number, y: number, dark: boolean) => {
    modules[y][x] = dark;
    isFn[y][x] = true;
  };

  const drawFormat = (mask: number) => {
    const bits = formatBits(mask);
    for (let i = 0; i <= 5; i++) {
      setFn(8, i, bit(bits, i));
    }
    setFn(8, 7, bit(bits, 6));
    setFn(8, 8, bit(bits, 7));
    setFn(7, 8, bit(bits, 8));
    for (let i = 9; i < 15; i++) {
      setFn(14 - i, 8, bit(bits, i));
    }
    for (let i = 0; i < 8; i++) {
      setFn(size - 1 - i, 8, bit(bits, i));
    }
    for (let i = 8; i < 15; i++) {
      setFn(8, size - 15 + i, bit(bits, i));
    }
    setFn(8, size - 8, true); // always-dark module
  };

  // Function patterns
  for (let i = 0; i < size; i++) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }
  const finder = (cx: number, cy: number) => {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const dist = Math.max(Math.abs(dx), Math.abs(dy));
        const x = cx + dx;
        const y = cy + dy;
        if (x >= 0 && x < size && y >= 0 && y < size) {
          setFn(x, y, dist !== 2 && dist !== 4);
        }
      }
    }
  };
  finder(3, 3);
  finder(size - 4, 3);
  finder(3, size - 4);

  const pos = ALIGN[version];
  const last = pos.length - 1;
  pos.forEach((py, i) =>
    pos.forEach((px, j) => {
      if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) {
        return;
      }
      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          setFn(px + dx, py + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
        }
      }
    }),
  );

  drawFormat(0); // reserve the format areas
  if (version >= 7) {
    let rem = version;
    for (let i = 0; i < 12; i++) {
      rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    }
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
      const a = size - 11 + (i % 3);
      const b = Math.floor(i / 3);
      setFn(a, b, bit(bits, i));
      setFn(b, a, bit(bits, i));
    }
  }

  // Place data (zig-zag, two columns at a time, skipping column 6)
  const codewords = buildCodewords(bytes, version);
  let bitIndex = 0;
  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) {
      right = 5;
    }
    for (let vert = 0; vert < size; vert++) {
      for (let j = 0; j < 2; j++) {
        const x = right - j;
        const upward = ((right + 1) & 2) === 0;
        const y = upward ? size - 1 - vert : vert;
        if (!isFn[y][x] && bitIndex < codewords.length * 8) {
          modules[y][x] = bit(codewords[bitIndex >>> 3], 7 - (bitIndex & 7));
          bitIndex++;
        }
      }
    }
  }

  // Pick the mask with the lowest penalty
  const applyMask = (mask: number) => {
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        if (!isFn[y][x] && MASKS[mask](x, y)) {
          modules[y][x] = !modules[y][x];
        }
      }
    }
  };
  let best = 0;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask++) {
    applyMask(mask);
    drawFormat(mask);
    const score = penalty(modules);
    if (score < bestScore) {
      bestScore = score;
      best = mask;
    }
    applyMask(mask); // undo
  }
  applyMask(best);
  drawFormat(best);
  return modules;
};
