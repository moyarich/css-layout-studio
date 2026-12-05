import { useState } from "react";
import { Boxes } from "lucide-react";
import type { EditorNodeId, EditorTheme } from "../../editor/types";
import { Preview, type SelectedPreviewElement } from "./Preview";
import "./CanvasArea.css";

type CanvasAreaProps = {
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
  const [spacingProperty, setSpacingProperty] = useState("padding-top");
  const spacingProperties = [
    "padding-top", "padding-right", "padding-bottom", "padding-left",
    "margin-top", "margin-right", "margin-bottom", "margin-left",
    ...(layout?.isContainer ? ["row-gap", "column-gap"] : []),
  ];
  const property = spacingProperties.includes(spacingProperty) ? spacingProperty : spacingProperties[0];
  const editable = !!onEditProperties && !!selection && selection.id === selectedId;
  const adjustSpacing = (delta: number) => {
    if (!editable || !selection || !onEditProperties) return;
    const value = getComputedStyle(selection.element).getPropertyValue(property).trim();
    const initial = value === "normal" && property.endsWith("-gap") ? 0 :
      /^-?\d+(?:\.\d+)?px$/.test(value) ? Number.parseFloat(value) : NaN;
    if (!Number.isFinite(initial)) return;
    const next = property.startsWith("margin-") ? initial + delta : Math.max(0, initial + delta);
    if (next !== initial) onEditProperties({ [property]: next + "px" });
  };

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
          <span title="Alt-click an element to select its parent">Alt + click: parent</span>
          {onEditProperties && <span title="Focus canvas, then Alt + arrows to resize by 1px; add Shift for 10px">Alt + arrows: resize</span>}
          <span title="Ctrl or Cmd + click adds elements; Alt + Shift + drag selects enclosed elements">Multi-select</span>
          {layout?.containerKind?.includes("grid") && <span title="Shift + arrows also extends the grid range">Shift + drag: grid area</span>}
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
      {editable && (
        <div className="canvas-area__spacing-controls" role="group" aria-label="Canvas spacing">
          <label>
            Spacing{" "}
            <select aria-label="Spacing property" value={property} onChange={event => setSpacingProperty(event.target.value)}>
              {spacingProperties.map(name => <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
          <button type="button" aria-label="Decrease spacing by 1 pixel" onClick={() => adjustSpacing(-1)}>−1</button>
          <button type="button" aria-label="Increase spacing by 1 pixel" onClick={() => adjustSpacing(1)}>+1</button>
          <button type="button" aria-label="Decrease spacing by 10 pixels" onClick={() => adjustSpacing(-10)}>−10</button>
          <button type="button" aria-label="Increase spacing by 10 pixels" onClick={() => adjustSpacing(10)}>+10</button>
        </div>
      )}
      <div className="canvas-area__scroll">
        <div className="canvas-area__frame">
          <Preview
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
