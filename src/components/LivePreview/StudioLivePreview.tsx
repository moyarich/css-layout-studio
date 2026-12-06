import { useCallback, type ReactNode } from "react";
import { Monitor, Tablet, Smartphone } from "lucide-react";
import { LivePreview } from "./LivePreview";
import { CanvasArea } from "../Preview/CanvasArea";
import {
  getExpandedRuleDeclarations,
  mergeExpandedDeclarations,
  getMatchingRules,
  parseCssSource,
} from "../../editor/css";
import { preferredSelector } from "../../editor/html";
import type { PageSource } from "../../studio/source-types";
import { useStudio } from "../../studio/StudioContext";
import "./LivePreview.css";
export interface PreviewViewport {
  id: string;
  label: string;
  width?: number;
  icon?: "desktop" | "tablet" | "phone";
}
export function StudioLivePreview({
  resizable = false,
  height,
  actions,
  sources,
  controls,
  viewports = [],
  defaultViewport,
  title = "Live preview",
  hint = "Select any region to adjust its layout in the inspector. HTML and CSS edits update the preview immediately.",
}: {
  resizable?: boolean;
  height?: number;
  actions?: ReactNode;
  sources: readonly PageSource[];
  controls?: ReactNode;
  viewports?: readonly PreviewViewport[];
  defaultViewport?: string;
  title?: string;
  hint?: string;
}) {
  const {
    device,
    setDevice,
    previewHtml,
    previewCss,
    document,
    canvasSelection,
    selectionSnapshot,
    publishSelection,
    selectedHastElement,
    previewSelection,
    theme,
    selectNode,
    refreshComputed,
    editDeclarations,
    editSelectedElements,
    preferredRule,
    selectedElement,
  } = useStudio();
  // Preserve authored units and length expressions by applying the visual delta.
  const editProperties = useCallback(
    (declarations: Record<string, string>) => {
      const matching = selectedElement
        ? getMatchingRules(document.cssAst, selectedElement).map(
            (entry) => entry.rule,
          )
        : [];
      const inlineText = selectedElement?.getAttribute("style");
      const inlineRule = inlineText
        ? parseCssSource("x {" + inlineText + "}").children.first
        : null;
      const inline =
        inlineRule?.type === "Rule"
          ? getExpandedRuleDeclarations(inlineRule)
          : {};
      const authored = mergeExpandedDeclarations([
        ...matching,
        ...(inlineRule?.type === "Rule" ? [inlineRule] : []),
      ]);
      const style = selectedElement ? getComputedStyle(selectedElement) : null;
      const view = selectedElement?.ownerDocument.defaultView;
      const root = selectedElement?.ownerDocument.documentElement;
      const converted = Object.fromEntries(
        Object.entries(declarations).map(([property, value]) => {
          const originalValue = authored[property]?.value;
          const resolved = style?.getPropertyValue(property).trim() ?? "";
          if (
            originalValue &&
            /^(?:calc|min|max|clamp|var|env)\(/i.test(originalValue) &&
            /^-?(?:\d*\.)?\d+px$/.test(resolved) &&
            /^-?(?:\d*\.)?\d+px$/.test(value)
          ) {
            const delta = Number(
              (parseFloat(value) - parseFloat(resolved)).toFixed(6),
            );
            return [
              property,
              delta
                ? `calc(${originalValue} ${delta < 0 ? "-" : "+"} ${Math.abs(delta)}px)`
                : originalValue,
            ];
          }
          const unit = originalValue
            ?.match(/^-?(?:\d*\.)?\d+(em|rem|vw|vh|vmin|vmax|%)$/i)?.[1]
            .toLowerCase();
          if (
            !unit ||
            !style ||
            !view ||
            !root ||
            !/^-?(?:\d*\.)?\d+px$/.test(value)
          )
            return [property, value];
          let scale =
            unit === "em"
              ? parseFloat(style.fontSize)
              : unit === "rem"
                ? parseFloat(view.getComputedStyle(root).fontSize)
                : unit === "vw"
                  ? view.innerWidth / 100
                  : unit === "vh"
                    ? view.innerHeight / 100
                    : unit === "vmin"
                      ? Math.min(view.innerWidth, view.innerHeight) / 100
                      : unit === "vmax"
                        ? Math.max(view.innerWidth, view.innerHeight) / 100
                        : 0;
          if (unit === "%") {
            const original = parseFloat(authored[property].value);
            const resolved = style.getPropertyValue(property);
            // A nonzero percentage with a pixel-resolved computed value gives
            // the actual containing-block scale without guessing its dimensions.
            if (original && /^-?(?:\d*\.)?\d+px$/.test(resolved))
              scale = parseFloat(resolved) / original;
          }
          return [
            property,
            Number.isFinite(scale) && scale > 0
              ? Number((parseFloat(value) / scale).toFixed(6)) + unit
              : value,
          ];
        }),
      );
      const stylesheet = new Map<
        import("css-tree").Rule | null,
        Record<string, string>
      >();
      for (const [property, value] of Object.entries(converted)) {
        const owner = authored[property]?.rule;
        if (inline[property] && owner === inlineRule) {
          editSelectedElements(property, value, true);
        } else {
          const target = owner ?? preferredRule;
          const group = stylesheet.get(target) ?? {};
          group[property] = value;
          stylesheet.set(target, group);
        }
      }
      for (const [rule, values] of stylesheet) editDeclarations(rule, values);
    },
    [
      editDeclarations,
      editSelectedElements,
      preferredRule,
      selectedElement,
      document.cssAst,
      document.revision,
    ],
  );
  const viewport =
    viewports.find((viewport) => viewport.id === device) ??
    viewports.find((viewport) => viewport.id === defaultViewport) ??
    viewports[0];
  const html = sources.find((source) => source.language === "html");
  const css = sources.find((source) => source.language === "css");
  return (
    <LivePreview
      resizable={resizable}
      title={title}
      hint={hint}
      height={height}
      width={viewport?.width}
      device={viewport?.id}
      actions={actions}
      controls={
        <>
          {controls}
          <PreviewViewportControls
            viewports={viewports}
            value={viewport?.id}
            onValueChange={setDevice}
          />
        </>
      }
      status={
        selectedHastElement
          ? preferredSelector(selectedHastElement)
          : ".container"
      }
    >
      <CanvasArea
        canvasSelection={canvasSelection}
        selectionVersion={selectionSnapshot}
        onSelectionChange={publishSelection}
        html={html?.edit ? previewHtml : (html?.code ?? "")}
        css={css?.edit ? previewCss : (css?.code ?? "")}
        selectedId={document.selectedNodeId}
        selectedLabel={
          selectedHastElement ? preferredSelector(selectedHastElement) : null
        }
        selection={previewSelection}
        theme={theme}
        onSelect={selectNode}
        onEditProperties={css?.edit ? editProperties : undefined}
        onSelectedElement={refreshComputed}
      />
    </LivePreview>
  );
}

export function PreviewVariantControls({
  options,
  value,
  onValueChange,
}: {
  options: readonly { id: string; label: string }[];
  value?: string;
  onValueChange: (id: string) => void;
}) {
  return options.length ? (
    <div className="segmented" role="group" aria-label="Layout implementation">
      {options.map((option) => (
        <button
          key={option.id}
          aria-pressed={option.id === value}
          onClick={() => onValueChange(option.id)}
        >
          {option.label}
        </button>
      ))}
    </div>
  ) : null;
}

export function PreviewViewportControls({
  viewports,
  value,
  onValueChange,
}: {
  viewports: readonly PreviewViewport[];
  value?: string;
  onValueChange: (id: string) => void;
}) {
  const icons = { desktop: Monitor, tablet: Tablet, phone: Smartphone };
  const viewport = viewports.find((item) => item.id === value);
  return viewports.length ? (
    <div className="viewport-controls">
      <div
        className="segmented devices"
        role="group"
        aria-label="Preview viewport"
      >
        {viewports.map(({ id, label, icon }) => {
          const Icon = icons[icon ?? "desktop"];
          return (
            <button
              key={id}
              title={label}
              aria-label={label}
              aria-pressed={id === value}
              onClick={() => onValueChange(id)}
            >
              <Icon size={16} />
              <span className="device-label">{label}</span>
            </button>
          );
        })}
      </div>
      <span className="viewport-label">
        {viewport?.width ? `${viewport.width} px` : "Responsive"}
      </span>
    </div>
  ) : null;
}
