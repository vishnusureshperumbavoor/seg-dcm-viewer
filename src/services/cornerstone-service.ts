import cornerstone from "cornerstone-core";
import cornerstoneTools from "cornerstone-tools";
import cornerstoneWADOImageLoader from "cornerstone-wado-image-loader";
import dicomParser from "dicom-parser";
import Hammer from "hammerjs";
import cornerstoneMath from "cornerstone-math";


let isCornerstoneInitialized = false;
let areGlobalToolsRegistered = false;
const toolBoundElements = new WeakSet<HTMLDivElement>();

const TOOL_NAMES = {
  Wwwc: "Wwwc",
  Pan: "Pan",
  Zoom: "Zoom",
  StackScrollMouseWheel: "StackScrollMouseWheel",
} as const;

const isElementEnabled = (element: HTMLDivElement): boolean => {
  try {
    return Boolean(cornerstone.getEnabledElement(element));
  } catch {
    return false;
  }
};

const registerGlobalTools = () => {
  if (areGlobalToolsRegistered) {
    return;
  }

  cornerstoneTools.addTool(cornerstoneTools.WwwcTool);
  cornerstoneTools.addTool(cornerstoneTools.PanTool);
  cornerstoneTools.addTool(cornerstoneTools.ZoomTool);
  cornerstoneTools.addTool(cornerstoneTools.StackScrollMouseWheelTool);
  areGlobalToolsRegistered = true;
};

const attachToolsToElement = (element: HTMLDivElement) => {
  if (toolBoundElements.has(element)) {
    return;
  }

  cornerstoneTools.addToolForElement(element, cornerstoneTools.WwwcTool);
  cornerstoneTools.addToolForElement(element, cornerstoneTools.PanTool);
  cornerstoneTools.addToolForElement(element, cornerstoneTools.ZoomTool);
  cornerstoneTools.addToolForElement(
    element,
    cornerstoneTools.StackScrollMouseWheelTool
  );

  toolBoundElements.add(element);
};

const activateElementTools = (element: HTMLDivElement) => {
  cornerstoneTools.setToolActiveForElement(element, TOOL_NAMES.Wwwc, {
    mouseButtonMask: 1,
  });
  cornerstoneTools.setToolActiveForElement(element, TOOL_NAMES.Pan, {
    mouseButtonMask: 2,
  });
  cornerstoneTools.setToolActiveForElement(element, TOOL_NAMES.Zoom, {
    mouseButtonMask: 4,
  });
  cornerstoneTools.setToolActiveForElement(
    element,
    TOOL_NAMES.StackScrollMouseWheel,
    {}
  );
};

export const initCornerstone = () => {
  if (!isCornerstoneInitialized) {
    cornerstoneWADOImageLoader.external.cornerstone = cornerstone;
    cornerstoneWADOImageLoader.external.dicomParser = dicomParser;

    cornerstoneTools.external.cornerstone = cornerstone;
    cornerstoneTools.external.Hammer = Hammer;
    cornerstoneTools.external.cornerstoneMath = cornerstoneMath;

    cornerstoneTools.init({
      showSVGCursors: true,
    });

    isCornerstoneInitialized = true;
  }

  registerGlobalTools();
};

export const enableCornerstoneViewport = async (
  element: HTMLDivElement,
  imageIds: string[]
): Promise<void> => {
  if (!isElementEnabled(element)) {
    cornerstone.enable(element);
  }

  const firstImage = await cornerstone.loadAndCacheImage(imageIds[0]);

  if (!isElementEnabled(element)) {
    return;
  }

  cornerstone.displayImage(element, firstImage);

  attachToolsToElement(element);

  cornerstoneTools.addStackStateManager(element, ["stack"]);
  cornerstoneTools.addToolState(element, "stack", {
    currentImageIdIndex: 0,
    imageIds,
  });

  activateElementTools(element);
};

export const disableCornerstoneViewport = (element: HTMLDivElement) => {
  if (isElementEnabled(element)) {
    cornerstone.disable(element);
  }
};
