import { useEffect, useRef } from "react";
import { getRenderingEngine, RenderingEngine, Enums as CoreEnums } from "@cornerstonejs/core";
import {
  ToolGroupManager,
  Enums as ToolsEnums,
  WindowLevelTool,
  PanTool,
  ZoomTool,
  StackScrollTool,
} from "@cornerstonejs/tools";
import { initCornerstone } from "../services/cornerstone-service";

type CornerstoneViewportProps = {
  imageIds: string[];
};

export default function CornerstoneViewport({ imageIds }: CornerstoneViewportProps) {
  const viewportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = viewportRef.current;
    if (!element || imageIds.length === 0) return;

    let isCancelled = false;
    let renderingEngine: RenderingEngine | null = null;
    
    const renderingEngineId = "mainViewerRenderingEngine";
    const viewportId = "CT_AXIAL_STACK";
    const toolGroupId = "mainViewerToolGroup";

    const setup = async () => {
      // 1. Initialize cornerstone libraries
      await initCornerstone();
      if (isCancelled) return;

      // 2. Safely get or create Rendering Engine
      let existingEngine = getRenderingEngine(renderingEngineId);
      if (existingEngine) {
        try {
          existingEngine.destroy();
        } catch (e) {}
      }

      renderingEngine = new RenderingEngine(renderingEngineId);

      // 3. Define viewport input
      const viewportInput = {
        viewportId,
        type: CoreEnums.ViewportType.STACK,
        element,
        defaultOptions: {
          background: [0, 0, 0] as [number, number, number],
        },
      };

      // 4. Set viewports
      renderingEngine.setViewports([viewportInput]);

      // 5. Setup Tools & ToolGroup
      let toolGroup = ToolGroupManager.getToolGroup(toolGroupId);
      if (!toolGroup) {
        toolGroup = ToolGroupManager.createToolGroup(toolGroupId)!;
        
        // Add tools to the group
        toolGroup.addTool(WindowLevelTool.toolName);
        toolGroup.addTool(PanTool.toolName);
        toolGroup.addTool(ZoomTool.toolName);
        toolGroup.addTool(StackScrollTool.toolName);

        // Bind tools to mouse/wheel
        toolGroup.setToolActive(WindowLevelTool.toolName, {
          bindings: [{ mouseButton: ToolsEnums.MouseBindings.Primary }],
        });
        toolGroup.setToolActive(PanTool.toolName, {
          bindings: [{ mouseButton: ToolsEnums.MouseBindings.Auxiliary }],
        });
        toolGroup.setToolActive(ZoomTool.toolName, {
          bindings: [{ mouseButton: ToolsEnums.MouseBindings.Secondary }],
        });
        toolGroup.setToolActive(StackScrollTool.toolName, {
          bindings: [{ mouseButton: ToolsEnums.MouseBindings.Wheel }],
        });
      }

      // Link tool group to the viewport
      toolGroup.addViewport(viewportId, renderingEngineId);

      // 6. Set Image IDs and render
      const viewport = renderingEngine.getViewport(viewportId) as any;
      if (viewport) {
        await viewport.setStack(imageIds);
        if (isCancelled) return;
        viewport.render();
      }
    };

    void setup();

    return () => {
      isCancelled = true;
      
      // Clean up ToolGroup
      const toolGroup = ToolGroupManager.getToolGroup(toolGroupId);
      if (toolGroup) {
        try {
          ToolGroupManager.destroyToolGroup(toolGroupId);
        } catch (e) {}
      }

      // Clean up Rendering Engine
      const engine = getRenderingEngine(renderingEngineId) || renderingEngine;
      if (engine) {
        try {
          engine.destroy();
        } catch (e) {}
      }
    };
  }, [imageIds]);

  return <div className="cornerstone-viewport" ref={viewportRef} style={{ width: "100%", height: "100%" }} />;
}
