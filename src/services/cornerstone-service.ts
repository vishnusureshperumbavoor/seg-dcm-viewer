import cornerstone from "cornerstone-core";
import cornerstoneTools from "cornerstone-tools";
import cornerstoneWADOImageLoader from "cornerstone-wado-image-loader";
import dicomParser from "dicom-parser";
import Hammer from "hammerjs";

let isCornerstoneInitialized = false;

export const initCornerstone = () => {
  if (isCornerstoneInitialized) {
    return;
  }

  cornerstoneWADOImageLoader.external.cornerstone = cornerstone;
  cornerstoneWADOImageLoader.external.dicomParser = dicomParser;

  cornerstoneTools.external.cornerstone = cornerstone;
  cornerstoneTools.external.Hammer = Hammer;

  cornerstoneTools.init({
    showSVGCursors: true,
  });

  cornerstoneTools.addTool(cornerstoneTools.WwwcTool);
  cornerstoneTools.addTool(cornerstoneTools.PanTool);
  cornerstoneTools.addTool(cornerstoneTools.ZoomTool);
  cornerstoneTools.addTool(cornerstoneTools.StackScrollMouseWheelTool);

  isCornerstoneInitialized = true;
};

export const enableCornerstoneViewport = (element: HTMLDivElement, imageIds: string[]) => {
  cornerstone.enable(element);

  cornerstone
    .loadAndCacheImage(imageIds[0])
    .then((image: any) => {
      cornerstone.displayImage(element, image);
      cornerstoneTools.addStackStateManager(element, ["stack"]);
      cornerstoneTools.addToolState(element, "stack", {
        currentImageIdIndex: 0,
        imageIds,
      });

      cornerstoneTools.setToolActive("Wwwc", { mouseButtonMask: 1 });
      cornerstoneTools.setToolActive("Pan", { mouseButtonMask: 2 });
      cornerstoneTools.setToolActive("Zoom", { mouseButtonMask: 4 });
      cornerstoneTools.setToolActive("StackScrollMouseWheel", {});
    })
    .catch((error: Error) => {
      console.error("Failed to load initial image:", error);
    });
};

export const disableCornerstoneViewport = (element: HTMLDivElement) => {
  if (cornerstone.getEnabledElement(element)) {
    cornerstone.disable(element);
  }
};
