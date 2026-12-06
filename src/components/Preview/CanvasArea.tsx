import { Boxes } from "lucide-react";
import type { EditorNodeId, EditorTheme } from "../../editor/types";
import {
  Preview,
  type CanvasSelection,
  type SelectedPreviewElement,
} from "./Preview";
import "./CanvasArea.css";

type CanvasAreaProps = {
  canvasSelection: { current: CanvasSelection };
  selectionVersion?: CanvasSelection;
  onSelectionChange?: () => void;
  className?: string;
  html: string;
  css: string;
  selectedId: EditorNodeId | null;
  selectedLabel: string | null;
  selection: SelectedPreviewElement | null;
  theme: EditorTheme;
  onSelect: (id: EditorNodeId) => void;
  onEditProperties?: (declarations: Record<string, string>) => void;
  onSelectedElement: (selection: SelectedPreviewElement | null) => void;
};

export function CanvasArea({
  className,
  canvasSelection,
  selectionVersion,
  onSelectionChange,
  html,
  css,
  selectedId,
  selectedLabel,
  selection,
  theme,
  onSelect,
  onEditProperties,
  onSelectedElement,
}: CanvasAreaProps) {
  const layout = selection?.layout;

  return (
    <section className={`canvas-area ${className ?? ""}`}>
      <div className="canvas-area__toolbar">
        <div className="canvas-area__preview-title">
          <span className="canvas-area__status-dot" />
          <Boxes size={14} />
          Live preview
        </div>
        <div className="canvas-area__selection-crumb">
          <span>Selected</span>
          <code>{selectedLabel ?? "None"}</code>
          <span title="Alt-click an element to select its parent">
            Alt + click: parent
          </span>
          {onEditProperties && (
            <span title="Focus canvas, then Alt + arrows to resize; Enter cycles spacing guides, arrows adjust, Escape exits; add Shift for 10px">
              Alt + arrows: resize
            </span>
          )}
          <span title="Ctrl or Cmd + click adds elements; Alt + Shift + drag selects enclosed elements">
            Multi-select
          </span>
          {layout?.containerKind?.includes("grid") && (
            <span title="Shift + arrows also extends the grid range">
              Shift + drag: grid area
            </span>
          )}
        </div>
        {layout?.showLayoutUi ? (
          <span
            className={`canvas-area__layout-role ${layout.role === "item" ? "canvas-area__layout-role--item" : layout.role === "both" ? "canvas-area__layout-role--both" : ""}`}
          >
            {layout.role === "both"
              ? "Layout item + container"
              : `Layout ${layout.role}`}
          </span>
        ) : null}
      </div>
      <div className="canvas-area__scroll">
        <div className="canvas-area__frame">
          <Preview
            canvasSelection={canvasSelection}
            selectionVersion={selectionVersion}
            onSelectionChange={onSelectionChange}
            html={html}
            css={css}
            selectedId={selectedId}
            theme={theme}
            onSelect={onSelect}
            onEditProperties={onEditProperties}
            onSelectedElement={onSelectedElement}
          />
        </div>
      </div>
    </section>
  );
}
