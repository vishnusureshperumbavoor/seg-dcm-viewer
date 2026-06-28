import { useEffect, useRef } from "react";
import {
  disableCornerstoneViewport,
  enableCornerstoneViewport,
  initCornerstone,
} from "../services/cornerstone-service";

type CornerstoneViewportProps = {
  imageIds: string[];
};

export default function CornerstoneViewport({ imageIds }: CornerstoneViewportProps) {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = viewportRef.current;

    if (!element || imageIds.length === 0) {
      return;
    }

    initCornerstone();

    let isCancelled = false;

    const setupViewport = async () => {
      try {
        await enableCornerstoneViewport(element, imageIds);
      } catch (error) {
        if (!isCancelled) {
          console.error("Failed to load initial image:", error);
        }
      }
    };

    void setupViewport();

    return () => {
      isCancelled = true;
      disableCornerstoneViewport(element);
    };
  }, [imageIds]);

  return <div className="cornerstone-viewport" ref={viewportRef} />;
}
