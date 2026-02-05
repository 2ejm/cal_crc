
import { CrcResult, CalculationStep } from '../types';

const toHex4 = (val: number) => `0x${val.toString(16).toUpperCase().padStart(4, '0')}`;
const toHex2 = (val: number) => val.toString(16).toUpperCase().padStart(2, '0');

/**
 * Calculates CRC-16 using the specific logic provided:
 * Initial: 0xFFFF
 * Polynomial: 0xA001
 * Method: Right shift, XOR if carry
 */
export const calculateCrc16 = (data: Uint8Array): CrcResult => {
  let crc = 0xFFFF;
  const steps: CalculationStep[] = [];

  for (let i = 0; i < data.length; i++) {
    const next = data[i];
    const preCrc = crc;
    
    // XOR the byte with the low order byte of the 16-bit CRC register
    crc ^= next;
    const postXorCrc = crc;

    // Process each bit
    for (let n = 0; n < 8; n++) {
      const carry = crc & 1;
      crc >>= 1;
      if (carry) {
        crc ^= 0xA001;
      }
    }
    
    steps.push({
      byteIndex: i,
      byteValue: next,
      byteHex: toHex2(next),
      preCrcHex: toHex4(preCrc),
      postXorCrcHex: toHex4(postXorCrc),
      postStepCrcHex: toHex4(crc)
    });
  }

  // C code logic for splitting bytes
  const crch = Math.floor(crc / 256);
  const crcl = crc % 256;

  // Formatting results
  const crcHex = crc.toString(16).toUpperCase().padStart(4, '0');
  
  // Appended result (low byte first, then high byte as per user C code)
  const appended = [...Array.from(data), crcl, crch];
  const appendedHex = appended
    .map(b => toHex2(b))
    .join(' ');

  return {
    crc,
    lowByte: crcl,
    highByte: crch,
    hex: `0x${crcHex}`,
    appendedHex,
    binary: crc.toString(2).padStart(16, '0'),
    steps
  };
};

export const hexToUint8Array = (hex: string): Uint8Array => {
  const cleanHex = hex.replace(/[^0-9A-Fa-f]/g, '');
  const result = new Uint8Array(Math.floor(cleanHex.length / 2));
  for (let i = 0; i < cleanHex.length - 1; i += 2) {
    result[i / 2] = parseInt(cleanHex.substring(i, i + 2), 16);
  }
  return result;
};

export const asciiToUint8Array = (text: string): Uint8Array => {
  return new TextEncoder().encode(text);
};
