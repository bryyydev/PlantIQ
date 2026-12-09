declare module 'jpeg-js/lib/decoder' {
  interface DecodeOptions {
    useTArray: true;
    formatAsRGBA?: boolean;
    tolerantDecoding?: boolean;
    maxResolutionInMP?: number;
    maxMemoryUsageInMB?: number;
  }
  interface DecodedImage {
    width: number;
    height: number;
    data: Uint8Array;
  }
  export default function decode(data: Uint8Array | ArrayBuffer, opts: DecodeOptions): DecodedImage;
}

declare module '*.tflite' {
  const asset: number;
  export default asset;
}
