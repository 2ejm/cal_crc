
export interface CalculationStep {
  byteIndex: number;
  byteValue: number;
  byteHex: string;
  preCrcHex: string;
  postXorCrcHex: string;
  postStepCrcHex: string;
}

export interface CrcResult {
  crc: number;
  lowByte: number;
  highByte: number;
  hex: string;
  appendedHex: string;
  binary: string;
  steps: CalculationStep[];
}

export type InputMode = 'HEX' | 'ASCII';
