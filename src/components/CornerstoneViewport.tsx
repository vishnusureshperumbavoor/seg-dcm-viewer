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
    enableCornerstoneViewport(element, imageIds);

    return () => {
      disableCornerstoneViewport(element);
    };
  }, [imageIds]);

  return <div className="cornerstone-viewport" ref={viewportRef} />;
}
