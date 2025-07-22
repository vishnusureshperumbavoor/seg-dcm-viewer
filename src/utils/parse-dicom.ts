import dcmjs from "dcmjs";

const { DicomMessage, DicomMetaDictionary } = dcmjs.data;
const { BitArray } = dcmjs.data;

function dataURLToBuffer(dataURL: string) {
  const byteString = atob(dataURL.split(",")[1]);
  const ab = new ArrayBuffer(byteString.length);
  const ia = new Uint8Array(ab);
  for (let i = 0; i < byteString.length; i++) {
    ia[i] = byteString.charCodeAt(i);
  }
  return ab;
}

function unpackBinarySegmentation(
  pixelData: Uint8Array,
  numPixels: number
): Uint8Array {
  const unpacked = new Uint8Array(numPixels);
  const unpackedBitArray: Uint8Array = BitArray.unpack(pixelData);
  for (let i = 0; i < numPixels; i++) {
    unpacked[i] = unpackedBitArray[i];
  }
  return unpacked;
}

export async function parseSeg(url: string) {
  const buffer = dataURLToBuffer(url);
  const dcmDict = DicomMessage.readFile(buffer);
  const dataset = DicomMetaDictionary.naturalizeDataset(dcmDict.dict);

  const isSeg = dataset.SOPClassUID === "1.2.840.10008.5.1.4.1.1.66.4";
  if (!isSeg) throw new Error("Not a DICOM SEG object");

  const pixelElement = dataset.PixelData;
  if (!pixelElement) throw new Error("No Pixel Data found in DICOM SEG");

  const pixelData = Array.isArray(pixelElement)
    ? pixelElement[0]
    : pixelElement;

  const rows = dataset.Rows;
  const cols = dataset.Columns;
  const numberOfFrames = dataset.NumberOfFrames || 1;

  const segmentSequence = dataset.SegmentSequence;
  const numSegments = Array.isArray(segmentSequence)
    ? segmentSequence.length
    : 1;

  if (numberOfFrames % numSegments !== 0) {
    console.warn(
      "Number of frames is not a multiple of number of segments. Parsing might be incorrect."
    );
  }
  const framesPerSegment = Math.floor(numberOfFrames / numSegments);

  const frameSize = rows * cols;

  let pixelSpacing = [1, 1];
  let sliceThickness = 1;

  if (dataset.SharedFunctionalGroupsSequence?.[0]?.PixelMeasuresSequence?.[0]) {
    const measures =
      dataset.SharedFunctionalGroupsSequence[0].PixelMeasuresSequence[0];
    pixelSpacing = measures.PixelSpacing || [1, 1];
    sliceThickness = measures.SliceThickness || 1;
  }

  const frames = [];
  const packedFrameLength = Math.ceil((rows * cols) / 8);

  for (let f = 0; f < numberOfFrames; f++) {
    const frameOffset = f * packedFrameLength;
    const packedFrame = new Uint8Array(
      pixelData.slice(frameOffset, frameOffset + packedFrameLength)
    );
    const unpacked = unpackBinarySegmentation(packedFrame, frameSize);
    frames.push(unpacked);
  }

  const labelmaps = [];
  for (let s = 0; s < numSegments; s++) {
    const segmentFrames = frames.slice(
      s * framesPerSegment,
      (s + 1) * framesPerSegment
    );

    if (segmentFrames.length === 0) continue;

    const flatPixels = new Uint8Array(frameSize * framesPerSegment);
    segmentFrames.forEach((frame, i) => {
      const segmentValue = s + 1;
      const segmentFrame = new Uint8Array(frame.length);
      for (let j = 0; j < frame.length; j++) {
        if (frame[j] > 0) {
          segmentFrame[j] = segmentValue;
        }
      }
      flatPixels.set(segmentFrame, i * frameSize);
    });

    labelmaps.push({
      pixelData: flatPixels,
      rows,
      cols,
      slices: framesPerSegment,
      pixelSpacing,
      sliceThickness,
    });
  }

  return labelmaps;
}
