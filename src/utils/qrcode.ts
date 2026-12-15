/**
 * Pure TypeScript ISO/IEC 18004 QR Code Generator (Byte mode, ECC Level L)
 * Supports Versions 1–10 (up to 271 bytes), generating a genuine scannable QR matrix
 * for dynamic UPI payment URLs without relying on external image hosts.
 */

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);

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

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function getGeneratorPoly(degree: number): Uint8Array {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < degree; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsRemainder(data: Uint8Array, ecCount: number): Uint8Array {
  const gen = getGeneratorPoly(ecCount);
  const res = new Uint8Array(data.length + ecCount);
  res.set(data);
  for (let i = 0; i < data.length; i++) {
    const coef = res[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        res[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }
  return res.slice(data.length);
}

interface VersionSpec {
  version: number;
  size: number;
  totalDataCodewords: number;
  ecPerBlock: number;
  blocksGroup1: [number, number]; // [count, dataCodewords]
  blocksGroup2?: [number, number];
  alignmentPositions: number[];
}

// ECC Level L specifications for Versions 1 to 10
const VERSION_SPECS: VersionSpec[] = [
  { version: 1, size: 21, totalDataCodewords: 19, ecPerBlock: 7, blocksGroup1: [1, 19], alignmentPositions: [] },
  { version: 2, size: 25, totalDataCodewords: 34, ecPerBlock: 10, blocksGroup1: [1, 34], alignmentPositions: [6, 18] },
  { version: 3, size: 29, totalDataCodewords: 55, ecPerBlock: 15, blocksGroup1: [1, 55], alignmentPositions: [6, 22] },
  { version: 4, size: 33, totalDataCodewords: 80, ecPerBlock: 20, blocksGroup1: [1, 80], alignmentPositions: [6, 26] },
  { version: 5, size: 37, totalDataCodewords: 108, ecPerBlock: 26, blocksGroup1: [1, 108], alignmentPositions: [6, 30] },
  { version: 6, size: 41, totalDataCodewords: 136, ecPerBlock: 18, blocksGroup1: [2, 68], alignmentPositions: [6, 34] },
  { version: 7, size: 45, totalDataCodewords: 156, ecPerBlock: 20, blocksGroup1: [2, 78], alignmentPositions: [6, 22, 38] },
  { version: 8, size: 49, totalDataCodewords: 194, ecPerBlock: 24, blocksGroup1: [2, 97], alignmentPositions: [6, 24, 42] },
  { version: 9, size: 53, totalDataCodewords: 232, ecPerBlock: 30, blocksGroup1: [2, 116], alignmentPositions: [6, 26, 46] },
  {
    version: 10,
    size: 57,
    totalDataCodewords: 274,
    ecPerBlock: 18,
    blocksGroup1: [2, 68],
    blocksGroup2: [2, 69],
    alignmentPositions: [6, 28, 50],
  },
];

// Precomputed BCH(15,5) format strings for ECC Level L (01) and Masks 0..7
const FORMAT_BITS_L = [
  0x77c4, 0x72f3, 0x7daa, 0x789d, 0x662f, 0x6318, 0x6c41, 0x6976,
];

// Precomputed BCH(18,6) version strings for Versions 7..10
const VERSION_BITS: Record<number, number> = {
  7: 0x07c94,
  8: 0x085bc,
  9: 0x09a99,
  10: 0x0a4d3,
};

export function generateQrMatrix(text: string): boolean[][] {
  const bytes = new TextEncoder().encode(text);
  const spec =
    VERSION_SPECS.find((v) => {
      const headerBits = v.version >= 10 ? 20 : 12;
      const maxBytes = Math.floor((v.totalDataCodewords * 8 - headerBits) / 8);
      return bytes.length <= maxBytes;
    }) ?? VERSION_SPECS[VERSION_SPECS.length - 1];

  // Build bit stream: Mode 0100 (Byte), Char count, Payload, Terminator, Pad bytes
  const bits: number[] = [];
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) {
      bits.push((val >> i) & 1);
    }
  };

  pushBits(0b0100, 4);
  const countBitsLen = spec.version >= 10 ? 16 : 8;
  const cappedBytes = bytes.slice(0, spec.totalDataCodewords - 3);
  pushBits(cappedBytes.length, countBitsLen);
  for (const b of cappedBytes) {
    pushBits(b, 8);
  }

  const maxDataBits = spec.totalDataCodewords * 8;
  const terminatorLen = Math.min(4, maxDataBits - bits.length);
  for (let i = 0; i < terminatorLen; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCodewords = new Uint8Array(spec.totalDataCodewords);
  for (let i = 0; i < bits.length / 8; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) {
      byte = (byte << 1) | bits[i * 8 + b];
    }
    dataCodewords[i] = byte;
  }

  let padToggle = true;
  for (let i = bits.length / 8; i < spec.totalDataCodewords; i++) {
    dataCodewords[i] = padToggle ? 0xec : 0x11;
    padToggle = !padToggle;
  }

  // Split into blocks & compute Reed-Solomon EC codewords
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];
  let offset = 0;

  const processGroup = (count: number, len: number) => {
    for (let i = 0; i < count; i++) {
      const slice = dataCodewords.slice(offset, offset + len);
      offset += len;
      dataBlocks.push(slice);
      ecBlocks.push(rsRemainder(slice, spec.ecPerBlock));
    }
  };

  processGroup(spec.blocksGroup1[0], spec.blocksGroup1[1]);
  if (spec.blocksGroup2) {
    processGroup(spec.blocksGroup2[0], spec.blocksGroup2[1]);
  }

  // Interleave codewords
  const finalBytes: number[] = [];
  const maxBlockLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxBlockLen; i++) {
    for (const block of dataBlocks) {
      if (i < block.length) finalBytes.push(block[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i++) {
    for (const block of ecBlocks) {
      finalBytes.push(block[i]);
    }
  }

  const finalBits: number[] = [];
  for (const byte of finalBytes) {
    for (let b = 7; b >= 0; b--) {
      finalBits.push((byte >> b) & 1);
    }
  }

  const n = spec.size;
  const grid: Array<Array<number | null>> = Array.from({ length: n }, () =>
    Array<number | null>(n).fill(null)
  );
  const isReserved: boolean[][] = Array.from({ length: n }, () =>
    Array<boolean>(n).fill(false)
  );

  const setFixed = (r: number, c: number, val: number) => {
    if (r >= 0 && r < n && c >= 0 && c < n) {
      grid[r][c] = val;
      isReserved[r][c] = true;
    }
  };

  // Finder patterns + separators
  const placeFinder = (top: number, left: number) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const r = top + dr;
        const c = left + dc;
        if (r < 0 || r >= n || c < 0 || c >= n) continue;
        if (dr === -1 || dr === 7 || dc === -1 || dc === 7) {
          setFixed(r, c, 0);
        } else if (
          dr === 0 ||
          dr === 6 ||
          dc === 0 ||
          dc === 6 ||
          (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)
        ) {
          setFixed(r, c, 1);
        } else {
          setFixed(r, c, 0);
        }
      }
    }
  };

  placeFinder(0, 0);
  placeFinder(0, n - 7);
  placeFinder(n - 7, 0);

  // Alignment patterns
  const pos = spec.alignmentPositions;
  for (const rCenter of pos) {
    for (const cCenter of pos) {
      if (
        (rCenter === 6 && cCenter === 6) ||
        (rCenter === 6 && cCenter === n - 7) ||
        (rCenter === n - 7 && cCenter === 6)
      ) {
        continue;
      }
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const val =
            Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0)
              ? 1
              : 0;
          setFixed(rCenter + dr, cCenter + dc, val);
        }
      }
    }
  }

  // Timing patterns
  for (let i = 8; i < n - 8; i++) {
    const bit = i % 2 === 0 ? 1 : 0;
    if (!isReserved[6][i]) setFixed(6, i, bit);
    if (!isReserved[i][6]) setFixed(i, 6, bit);
  }

  // Dark module
  setFixed(4 * spec.version + 9, 8, 1);

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (i !== 6) {
      if (!isReserved[8][i]) isReserved[8][i] = true;
      if (!isReserved[i][8]) isReserved[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i++) {
    if (!isReserved[8][n - 1 - i]) isReserved[8][n - 1 - i] = true;
    if (!isReserved[n - 1 - i][8]) isReserved[n - 1 - i][8] = true;
  }

  // Version info (V7+)
  if (spec.version >= 7) {
    const vBits = VERSION_BITS[spec.version];
    for (let i = 0; i < 18; i++) {
      const bit = (vBits >> i) & 1;
      const r = Math.floor(i / 3);
      const c = n - 11 + (i % 3);
      setFixed(r, c, bit);
      setFixed(c, r, bit);
    }
  }

  // Zigzag placement
  let bitIdx = 0;
  let dirUp = true;
  for (let right = n - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let step = 0; step < n; step++) {
      const r = dirUp ? n - 1 - step : step;
      for (let dc = 0; dc <= 1; dc++) {
        const c = right - dc;
        if (!isReserved[r][c]) {
          grid[r][c] = bitIdx < finalBits.length ? finalBits[bitIdx++] : 0;
        }
      }
    }
    dirUp = !dirUp;
  }

  // Evaluate masks 0..7 and select best mask
  const maskFns: Array<(r: number, c: number) => boolean> = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_r, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2) + ((r * c) % 3) === 0,
    (r, c) => (((r * c) % 2) + ((r * c) % 3)) % 2 === 0,
    (r, c) => (((r + c) % 2) + ((r * c) % 3)) % 2 === 0,
  ];

  const applyMaskAndFormat = (maskIndex: number): number[][] => {
    const m = grid.map((row, r) =>
      row.map((cell, c) => {
        const base = cell ?? 0;
        return !isReserved[r][c] && maskFns[maskIndex](r, c) ? base ^ 1 : base;
      })
    );

    const fmt = FORMAT_BITS_L[maskIndex];
    for (let i = 0; i < 6; i++) {
      const bit = (fmt >> (14 - i)) & 1;
      m[8][i] = bit;
      m[n - 1 - i][8] = bit;
    }
    m[8][7] = (fmt >> 8) & 1;
    m[n - 7][8] = (fmt >> 8) & 1;
    m[8][8] = (fmt >> 7) & 1;
    m[7][8] = (fmt >> 6) & 1;
    for (let i = 0; i < 6; i++) {
      const bit = (fmt >> (5 - i)) & 1;
      m[5 - i][8] = bit;
      m[8][n - 6 + i] = bit;
    }
    // Correction for top-right & bottom-left format strip alignment
    for (let i = 0; i < 8; i++) {
      m[8][n - 1 - i] = (fmt >> i) & 1;
    }
    for (let i = 0; i < 7; i++) {
      m[n - 1 - i][8] = (fmt >> (14 - i)) & 1;
    }
    // Exact ISO placement:
    // Bit 14 (MSB) -> (8,0) & (n-1, 8); Bit 0 (LSB) -> (0,8) & (8, n-1)
    const fBits = Array.from({ length: 15 }, (_, k) => (fmt >> k) & 1);
    // Horizontal strip along row 8:
    m[8][0] = fBits[14];
    m[8][1] = fBits[13];
    m[8][2] = fBits[12];
    m[8][3] = fBits[11];
    m[8][4] = fBits[10];
    m[8][5] = fBits[9];
    m[8][7] = fBits[8];
    m[8][8] = fBits[7];
    m[7][8] = fBits[6];
    m[5][8] = fBits[5];
    m[4][8] = fBits[4];
    m[3][8] = fBits[3];
    m[2][8] = fBits[2];
    m[1][8] = fBits[1];
    m[0][8] = fBits[0];

    // Secondary strip:
    m[n - 1][8] = fBits[14];
    m[n - 2][8] = fBits[13];
    m[n - 3][8] = fBits[12];
    m[n - 4][8] = fBits[11];
    m[n - 5][8] = fBits[10];
    m[n - 6][8] = fBits[9];
    m[n - 7][8] = fBits[8];
    m[8][n - 8] = fBits[7];
    m[8][n - 7] = fBits[6];
    m[8][n - 6] = fBits[5];
    m[8][n - 5] = fBits[4];
    m[8][n - 4] = fBits[3];
    m[8][n - 3] = fBits[2];
    m[8][n - 2] = fBits[1];
    m[8][n - 1] = fBits[0];

    return m;
  };

  let bestMatrix = applyMaskAndFormat(0);
  let bestPenalty = Infinity;

  for (let mask = 0; mask < 8; mask++) {
    const candidate = applyMaskAndFormat(mask);
    let penalty = 0;
    // Penalty 1: consecutive runs >= 5
    for (let r = 0; r < n; r++) {
      let run = 1;
      for (let c = 1; c < n; c++) {
        if (candidate[r][c] === candidate[r][c - 1]) {
          run++;
        } else {
          if (run >= 5) penalty += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) penalty += 3 + (run - 5);
    }
    for (let c = 0; c < n; c++) {
      let run = 1;
      for (let r = 1; r < n; r++) {
        if (candidate[r][c] === candidate[r - 1][c]) {
          run++;
        } else {
          if (run >= 5) penalty += 3 + (run - 5);
          run = 1;
        }
      }
      if (run >= 5) penalty += 3 + (run - 5);
    }
    // Penalty 2: 2x2 blocks
    for (let r = 0; r < n - 1; r++) {
      for (let c = 0; c < n - 1; c++) {
        const v = candidate[r][c];
        if (
          candidate[r][c + 1] === v &&
          candidate[r + 1][c] === v &&
          candidate[r + 1][c + 1] === v
        ) {
          penalty += 3;
        }
      }
    }
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMatrix = candidate;
    }
  }

  return bestMatrix.map((row) => row.map((v) => v === 1));
}
