import { useEffect, useRef, useState } from "react";
import cornerstone from "cornerstone-core";
import { initCornerstone } from "../services/cornerstone-service";

type SeriesThumbnailProps = {
  imageId: string;
};

export default function SeriesThumbnail({ imageId }: SeriesThumbnailProps) {
  const elementRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    // Ensure cornerstone external dependencies and tools are initialized
    initCornerstone();

    let isCancelled = false;

    const loadAndRender = async () => {
      try {
        setLoading(true);
        setError(false);

        // Enable element in Cornerstone
        cornerstone.enable(element);

        // Load image
        const image = await cornerstone.loadAndCacheImage(imageId);

        if (isCancelled) {
          return;
        }

        // Display image
        cornerstone.displayImage(element, image);
        cornerstone.fitToWindow(element);
        setLoading(false);
      } catch (err) {
        console.error("Failed to load series thumbnail image:", err);
        if (!isCancelled) {
          setError(true);
          setLoading(false);
        }
      }
    };

    void loadAndRender();

    return () => {
      isCancelled = true;
      try {
        cornerstone.disable(element);
      } catch (err) {
        // Suppress errors during cleanup if element is already unmounted or disabled
      }
    };
  }, [imageId]);

  return (
    <div className="series-thumbnail-container">
      <div 
        ref={elementRef} 
        className="series-thumbnail-viewport"
      />
      {loading && (
        <div className="thumbnail-overlay">
          <span className="loading-spinner small" />
        </div>
      )}
      {error && (
        <div className="thumbnail-overlay error">
          <span>Error</span>
        </div>
      )}
    </div>
  );
}
