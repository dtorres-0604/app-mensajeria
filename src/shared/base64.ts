import { decode as b64Decode, encode as b64Encode } from 'base-64';

export const encodeBase64 = (value: string): string => b64Encode(value);

export const decodeBase64 = (value: string): string => b64Decode(value);
