import { useEffect, useRef } from "react";

import previewCss from "./preview.css?raw";
import {
  EditorNodeId,
  EditorTheme,
  ElementLayoutInfo,
  LayoutKind,
  LayoutRole,
} from "../../types";

export type SelectedPreviewElement = {
  id: EditorNodeId;
  element: HTMLElement;
  layout: ElementLayoutInfo;
};

export type CanvasSelection = {
  primary: EditorNodeId | null;
  additional: Set<EditorNodeId>;
  activeCell: string | null;
  rangeEnd: string | null;
};

type Props = {
  selectionVersion?: unknown;
  canvasSelection: { current: CanvasSelection };
  onSelectionChange?: () => void;
  html: string;
  css: string;
  selectedId: EditorNodeId | null;
  theme: EditorTheme;

  onSelect: (id: EditorNodeId) => void;
  onEditProperties?: (declarations: Record<string, string>) => void;

  onSelectedElement: (selection: SelectedPreviewElement | null) => void;
};

const LAYOUT_DISPLAYS = new Set(["flex", "inline-flex", "grid", "inline-grid"]);

function getComputedStyleForElement(
  element: HTMLElement | null,
): CSSStyleDeclaration | null {
  if (!element) return null;

  const ownerWindow = element.ownerDocument.defaultView;

  if (!ownerWindow) return null;

  return ownerWindow.getComputedStyle(element);
}

function getLayoutKind(element: HTMLElement | null): LayoutKind {
  const style = getComputedStyleForElement(element);

  if (!style) return null;

  const display = style.display;

  if (!LAYOUT_DISPLAYS.has(display)) {
    return null;
  }

  return display as Exclude<LayoutKind, null>;
}

/**
 * display: contents does not create its own box.
 *
 * For layout purposes, move upward until an actual
 * layout box is found.
 */
function getLayoutParent(element: HTMLElement): HTMLElement | null {
  let parent = element.parentElement;

  while (parent) {
    const style = getComputedStyleForElement(parent);

    if (!style) {
      return parent;
    }

    if (style.display !== "contents") {
      return parent;
    }

    parent = parent.parentElement;
  }

  return null;
}

function getElementLayoutInfo(element: HTMLElement): ElementLayoutInfo {
  const layoutParent = getLayoutParent(element);

  const elementStyle = getComputedStyleForElement(element);

  const containerKind = getLayoutKind(element);

  const parentContainerKind = getLayoutKind(layoutParent);

  const createsLayoutBox =
    elementStyle !== null &&
    elementStyle.display !== "none" &&
    elementStyle.display !== "contents";

  const participatesInParentLayout =
    createsLayoutBox &&
    elementStyle.position !== "absolute" &&
    elementStyle.position !== "fixed";

  const isContainer = createsLayoutBox && containerKind !== null;

  const isItem = participatesInParentLayout && parentContainerKind !== null;

  let role: LayoutRole = "none";

  if (isContainer && isItem) {
    role = "both";
  } else if (isContainer) {
    role = "container";
  } else if (isItem) {
    role = "item";
  }

  return {
    role,

    isContainer,
    isItem,

    containerKind,
    parentContainerKind,

    showLayoutUi: isContainer || isItem,

    showContainerUi: isContainer,

    showItemUi: isItem,
  };
}

function isDisplayContents(element: HTMLElement) {
  return getComputedStyleForElement(element)?.display === "contents";
}

function getLayoutItems(container: HTMLElement): HTMLElement[] {
  const items: HTMLElement[] = [];

  const visit = (parent: HTMLElement) => {
    Array.from(parent.children).forEach((child) => {
      if (!(child instanceof HTMLElement)) return;

      if (isDisplayContents(child)) {
        visit(child);
        return;
      }

      const style = getComputedStyleForElement(child);
      const participatesInLayout =
        style !== null &&
        style.display !== "none" &&
        style.position !== "absolute" &&
        style.position !== "fixed";

      if (participatesInLayout && child.hasAttribute("data-editor-id")) {
        items.push(child);
      }
    });
  };

  visit(container);
  return items;
}

function clearPreviewState(shadow: ShadowRoot) {
  shadow
    .querySelectorAll<HTMLElement>("[data-editor-id]")
    .forEach((element) => {
      element.classList.remove(
        "preview-selected",
        "preview-layout-container",
        "preview-layout-item",
        "preview-layout-both",
        "preview-layout-parent",
        "preview-related-item",
      );
    });
}

function initializeLayoutMetadata(shadow: ShadowRoot) {
  shadow
    .querySelectorAll<HTMLElement>("[data-editor-id]")
    .forEach((element) => {
      const layout = getElementLayoutInfo(element);
      element.dataset.layoutRole = layout.role;

      if (layout.containerKind)
        element.dataset.layoutContainer = layout.containerKind;
      else delete element.dataset.layoutContainer;

      if (layout.parentContainerKind)
        element.dataset.layoutItem = layout.parentContainerKind;
      else delete element.dataset.layoutItem;
    });
}

function applyRelatedLayoutState(
  element: HTMLElement,
  layout: ElementLayoutInfo,
) {
  if (layout.isContainer) {
    getLayoutItems(element).forEach((item) => {
      item.classList.add("preview-related-item");
      item.dataset.layoutItem = layout.containerKind ?? undefined;
    });
  }

  if (layout.isItem) {
    const parent = getLayoutParent(element);
    if (!parent) return;

    parent.classList.add("preview-layout-parent");
    parent.dataset.layoutContainer = layout.parentContainerKind ?? undefined;
    getLayoutItems(parent).forEach((item) => {
      if (item !== element) item.classList.add("preview-related-item");
    });
  }
}

function applyLayoutPreviewState(
  element: HTMLElement,
  layout: ElementLayoutInfo,
) {
  element.classList.add("preview-selected");

  element.dataset.layoutRole = layout.role;

  if (layout.containerKind) {
    element.dataset.layoutContainer = layout.containerKind;
  }

  if (layout.parentContainerKind) {
    element.dataset.layoutItem = layout.parentContainerKind;
  }

  switch (layout.role) {
    case "container":
      element.classList.add("preview-layout-container");
      break;

    case "item":
      element.classList.add("preview-layout-item");
      break;

    case "both":
      element.classList.add("preview-layout-both");
      break;
  }
}

function findEditorElementFromEvent(event: Event): HTMLElement | null {
  const path = event.composedPath();

  return (
    path.find(
      (item): item is HTMLElement =>
        item instanceof HTMLElement && item.hasAttribute("data-editor-id"),
    ) ?? null
  );
}

export function Preview({
  selectionVersion,
  canvasSelection,
  onSelectionChange,
  html,
  css,
  selectedId,
  theme,
  onSelect,
  onEditProperties,
  onSelectedElement,
}: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const renderedHtmlRef = useRef<string | null>(null);
  const redrawRef = useRef<(() => void) | null>(null);
  const selectionRef = canvasSelection;
  const keyboardHandleRef = useRef<{
    primary: EditorNodeId | null;
    property: string | null;
  }>({ primary: null, property: null });

  useEffect(() => {
    redrawRef.current?.();
  }, [selectionVersion]);

  useEffect(() => {
    const host = hostRef.current;

    if (!host) return;
    host.dataset.theme = theme;

    const shadow =
      host.shadowRoot ??
      host.attachShadow({
        mode: "open",
      });

    let styleElement =
      shadow.querySelector<HTMLStyleElement>("#preview-styles");
    let previewRoot = shadow.querySelector<HTMLDivElement>("#preview-root");

    if (!styleElement || !previewRoot) {
      shadow.innerHTML = `
        <style id="preview-styles"></style>
        <div id="preview-root"></div>
      `;
      styleElement = shadow.querySelector<HTMLStyleElement>("#preview-styles");
      previewRoot = shadow.querySelector<HTMLDivElement>("#preview-root");
    }

    if (!styleElement || !previewRoot) return;

    // CSS edits should not recreate the preview document. Keeping these nodes
    // mounted preserves the selected HTMLElement and prevents the inspector's
    // RJSF tree from remounting (and dropping input focus) on every commit.
    styleElement.textContent = `${previewCss}\n${css}`;
    previewRoot.dataset.theme = theme;
    if (renderedHtmlRef.current !== html) {
      previewRoot.innerHTML = html;
      renderedHtmlRef.current = html;
    }

    clearPreviewState(shadow);
    initializeLayoutMetadata(shadow);

    const selected = selectedId
      ? shadow.querySelector<HTMLElement>(
          `[data-editor-id="${CSS.escape(selectedId)}"]`,
        )
      : null;

    if (selected && selectedId) {
      const layout = getElementLayoutInfo(selected);

      applyLayoutPreviewState(selected, layout);
      applyRelatedLayoutState(selected, layout);

      onSelectedElement({
        id: selectedId,
        element: selected,
        layout,
      });
    } else {
      onSelectedElement(null);
    }

    // Draw editor chrome outside the authored document, so it never affects layout.
    const overlay = document.createElement("div");
    overlay.className = "studio-selection-overlay";
    overlay.setAttribute("role", "group");
    overlay.setAttribute("aria-label", "Visual layout guides");
    shadow.append(overlay);
    let hovered: HTMLElement | null = null;
    const selection = selectionRef.current;
    if (selection.primary !== selectedId) {
      selection.primary = selectedId;
      selection.additional.clear();
      selection.activeCell = null;
      selection.rangeEnd = null;
    }
    const additional = selection.additional;
    let marquee: {
      id: number;
      x: number;
      y: number;
      endX: number;
      endY: number;
    } | null = null;
    type DragProperty = {
      property: string;
      initial: number;
      value: number;
      original: string;
      priority: string;
      direction: number;
      axis: "x" | "y";
    };
    let spacingDrag: {
      id: number;
      x: number;
      y: number;
      properties: DragProperty[];
    } | null = null;
    // Ask the browser to resolve percentage and intrinsic constraints in the
    // actual layout context. Restore the authored inline declaration exactly.
    const resizeValue = (property: string, requested: number) => {
      const style = getComputedStyleForElement(selected);
      if (property.startsWith("margin-")) return requested;
      if (!selected || !style || !["width", "height"].includes(property))
        return Math.max(0, requested);
      const pixel = (value: string, fallback: number) =>
        /^-?\d+(?:\.\d+)?px$/.test(value) ? parseFloat(value) : fallback;
      const min = pixel(style.getPropertyValue("min-" + property), 0);
      const max = pixel(style.getPropertyValue("max-" + property), Infinity);
      return Math.max(min, Math.min(max, requested));
    };
    const constrainedSize = (property: string, requested: number) => {
      if (!selected || !["width", "height"].includes(property))
        return requested;
      const style = getComputedStyleForElement(selected);
      if (!style) return requested;
      // Flex shrink/stretch can make used dimensions differ from authored
      // dimensions independently of constraints. Keep the requested value in
      // those contexts rather than treating flex distribution as a constraint.
      const parent = selected.parentElement;
      const parentDisplay = parent ? getComputedStyle(parent).display : "";
      if (parentDisplay.includes("flex")) return requested;
      const min = style.getPropertyValue("min-" + property);
      const max = style.getPropertyValue("max-" + property);
      if (!/%|calc\(|min\(|max\(|clamp\(|content|stretch/.test(min + " " + max))
        return requested;
      const original = selected.style.getPropertyValue(property);
      const priority = selected.style.getPropertyPriority(property);
      try {
        selected.style.setProperty(property, requested + "px", "important");
        const used = getComputedStyle(selected).getPropertyValue(property);
        return /^\d+(?:\.\d+)?px$/.test(used) ? parseFloat(used) : requested;
      } finally {
        if (original) selected.style.setProperty(property, original, priority);
        else selected.style.removeProperty(property);
      }
    };
    const restoreDrag = (edit: NonNullable<typeof spacingDrag>) => {
      for (const item of edit.properties) {
        if (item.original)
          selected?.style.setProperty(
            item.property,
            item.original,
            item.priority,
          );
        else selected?.style.removeProperty(item.property);
      }
    };
    let frame = 0;
    let gridNavigation: {
      rows: number;
      columns: number;
      vertical: boolean;
      reverseInline: boolean;
      reverseBlock: boolean;
      reveal: (row: number, column: number) => void;
      hit: (x: number, y: number) => string | null;
    } | null = null;
    const handleKey = (node: HTMLElement) => node.dataset.property ?? "";
    if (keyboardHandleRef.current.primary !== selectedId)
      keyboardHandleRef.current = { primary: selectedId, property: null };
    let keyboardHandle = keyboardHandleRef.current.property;
    let requestGuideFocus = !!keyboardHandle && document.activeElement === host;
    const draw = () => {
      if (!drag && !marquee) onSelectionChange?.();
      const restoreGuideFocus =
        requestGuideFocus ||
        !!(shadow.activeElement && overlay.contains(shadow.activeElement));
      requestGuideFocus = false;
      overlay.replaceChildren();
      gridNavigation = null;
      const origin = host.getBoundingClientRect();
      if (spacingDrag) {
        const measurement = document.createElement("span");
        measurement.className = "studio-drag-measurement";
        measurement.setAttribute("aria-hidden", "true");
        measurement.textContent = spacingDrag.properties
          .map((item) => item.property + ": " + item.value + "px")
          .join(" · ");
        Object.assign(measurement.style, {
          left: spacingDrag.x - origin.left + "px",
          top: spacingDrag.y - origin.top - 28 + "px",
        });
        overlay.append(measurement);
      }
      const box = (element: HTMLElement, kind: string) => {
        const rect = element.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const node = document.createElement("div");
        node.className = "studio-selection-box " + kind;
        Object.assign(node.style, {
          left: `${rect.left - origin.left}px`,
          top: `${rect.top - origin.top}px`,
          width: `${rect.width}px`,
          height: `${rect.height}px`,
        });
        overlay.append(node);
        return node;
      };
      if (hovered && hovered !== selected) box(hovered, "is-hovered");
      for (const id of additional) {
        const item = previewRoot.querySelector<HTMLElement>(
          `[data-editor-id="${CSS.escape(id)}"]`,
        );
        if (item && item !== selected) box(item, "is-additional");
      }
      if (marquee) {
        const region = document.createElement("div");
        region.className = "studio-marquee";
        region.setAttribute("aria-hidden", "true");
        Object.assign(region.style, {
          left: Math.min(marquee.x, marquee.endX) - origin.left + "px",
          top: Math.min(marquee.y, marquee.endY) - origin.top + "px",
          width: Math.abs(marquee.endX - marquee.x) + "px",
          height: Math.abs(marquee.endY - marquee.y) + "px",
        });
        overlay.append(region);
      }
      if (!selected) return;
      const parent =
        selected.parentElement?.closest<HTMLElement>("[data-editor-id]");
      if (parent) box(parent, "is-parent");
      if (getLayoutKind(selected)) {
        getLayoutItems(selected).forEach((item) => box(item, "is-child"));
      }
      const outline = box(selected, "is-selected");
      if (!outline) return;
      const rect = selected.getBoundingClientRect();
      const style = getComputedStyleForElement(selected);
      if (style) {
        const px = (value: string) => Math.max(0, parseFloat(value) || 0);
        const band = (
          kind: string,
          side: string,
          x: number,
          y: number,
          width: number,
          height: number,
        ) => {
          if (width <= 0 || height <= 0) return;
          const node = document.createElement("div");
          node.className = "studio-box-band " + kind;
          node.dataset.side = side;
          node.dataset.property = kind + "-" + side;
          Object.assign(node.style, {
            left: x + "px",
            top: y + "px",
            width: width + "px",
            height: height + "px",
          });
          outline.append(node);
        };
        const w = rect.width,
          h = rect.height;
        const t = px(style.paddingTop),
          r = px(style.paddingRight);
        const b = px(style.paddingBottom),
          l = px(style.paddingLeft);
        const bt = px(style.borderTopWidth),
          br = px(style.borderRightWidth);
        const bb = px(style.borderBottomWidth),
          bl = px(style.borderLeftWidth);
        band("padding", "top", bl, bt, w - bl - br, t);
        band("padding", "bottom", bl, h - bb - b, w - bl - br, b);
        band("padding", "left", bl, bt + t, l, h - bt - bb - t - b);
        band("padding", "right", w - br - r, bt + t, r, h - bt - bb - t - b);
        const mt = px(style.marginTop),
          mr = px(style.marginRight);
        const mb = px(style.marginBottom),
          ml = px(style.marginLeft);
        band("margin", "top", -ml, -mt, w + ml + mr, mt);
        band("margin", "bottom", -ml, h, w + ml + mr, mb);
        band("margin", "left", -ml, 0, ml, h);
        band("margin", "right", w, 0, mr, h);
        // Zero spacing has no visible band. Provide distinct small drag targets
        // at the inner and outer edge midpoints, without changing layout.
        if (onEditProperties) {
          const zeroHandle = (property: string, x: number, y: number) => {
            if (
              !/^(0(?:px)?|normal)$/.test(
                style.getPropertyValue(property).trim(),
              )
            )
              return;
            const handle = document.createElement("div");
            handle.className = "studio-zero-spacing";
            handle.dataset.property = property;
            handle.dataset.axis = /left|right/.test(property) ? "x" : "y";
            Object.assign(handle.style, { left: x + "px", top: y + "px" });
            outline.append(handle);
          };
          zeroHandle("padding-top", w / 2, bt + 5);
          zeroHandle("padding-bottom", w / 2, h - bb - 5);
          zeroHandle("padding-left", bl + 5, h / 2);
          zeroHandle("padding-right", w - br - 5, h / 2);
          zeroHandle("margin-top", w / 2, -5);
          zeroHandle("margin-bottom", w / 2, h + 5);
          zeroHandle("margin-left", -5, h / 2);
          zeroHandle("margin-right", w + 5, h / 2);
        }
      }
      // Resolved grid tracks are expressed in pixels by the browser.
      if (
        style &&
        (style.display === "grid" || style.display === "inline-grid")
      ) {
        const tracks = (value: string) => {
          const tokens = value
            .replace(/\[[^\]]*\]/g, "")
            .trim()
            .split(/\s+/);
          return tokens.every((token) => /^\d+(?:\.\d+)?px$/.test(token))
            ? tokens.map(parseFloat)
            : [];
        };
        const columns = tracks(style.gridTemplateColumns);
        const rows = tracks(style.gridTemplateRows);
        const resolveGap = (value: string, size: number) =>
          value.endsWith("%")
            ? ((parseFloat(value) || 0) * size) / 100
            : parseFloat(value) || 0;
        const startX =
          selected.clientLeft + (parseFloat(style.paddingLeft) || 0);
        const startY = selected.clientTop + (parseFloat(style.paddingTop) || 0);
        // Resolve content alignment against the content box, not the border box.
        const alignedTracks = (
          tracks: number[],
          gap: number,
          size: number,
          alignment: string,
        ) => {
          const free =
            size -
            tracks.reduce((sum, track) => sum + track, 0) -
            gap * Math.max(0, tracks.length - 1);
          const mode = alignment.replace(/^(safe|unsafe) /, "");
          if (free < 0 && alignment.startsWith("safe "))
            return { offset: 0, gap };
          if (mode === "center") return { offset: free / 2, gap };
          if (mode === "end" || mode === "flex-end" || mode === "right")
            return { offset: free, gap };
          if (free > 0 && mode === "space-between" && tracks.length > 1)
            return { offset: 0, gap: gap + free / (tracks.length - 1) };
          if (free > 0 && mode === "space-around")
            return {
              offset: free / tracks.length / 2,
              gap: gap + free / tracks.length,
            };
          if (free > 0 && mode === "space-evenly")
            return {
              offset: free / (tracks.length + 1),
              gap: gap + free / (tracks.length + 1),
            };
          if (free < 0 && (mode === "space-around" || mode === "space-evenly"))
            return { offset: 0, gap };
          return { offset: 0, gap };
        };
        const contentWidth =
          selected.clientWidth -
          (parseFloat(style.paddingLeft) || 0) -
          (parseFloat(style.paddingRight) || 0);
        const contentHeight =
          selected.clientHeight -
          (parseFloat(style.paddingTop) || 0) -
          (parseFloat(style.paddingBottom) || 0);
        const gapX = resolveGap(
          style.columnGap,
          style.writingMode === "horizontal-tb" ? contentWidth : contentHeight,
        );
        const gapY = resolveGap(
          style.rowGap,
          style.writingMode === "horizontal-tb" ? contentHeight : contentWidth,
        );
        const supported = (value: string) =>
          /^(?:(?:safe|unsafe) )?(?:normal|start|end|flex-start|flex-end|left|right|center|stretch|space-between|space-around|space-evenly)$/.test(
            value,
          );
        if (
          columns.length &&
          rows.length &&
          [
            "horizontal-tb",
            "vertical-rl",
            "vertical-lr",
            "sideways-rl",
            "sideways-lr",
          ].includes(style.writingMode) &&
          supported(style.justifyContent) &&
          supported(style.alignContent)
        ) {
          const rtl =
            (style.direction === "rtl") !==
            (style.writingMode === "sideways-lr");
          const vertical = style.writingMode !== "horizontal-tb";
          const reverseBlock = style.writingMode.endsWith("-rl");
          const inlineSize = vertical ? contentHeight : contentWidth;
          const blockSize = vertical ? contentWidth : contentHeight;
          const justification = style.justifyContent.replace(
            /\b(left|right)$/,
            (side) =>
              vertical ? "start" : (side === "left") === rtl ? "end" : "start",
          );
          const inline = alignedTracks(
            columns,
            gapX,
            inlineSize,
            justification,
          );
          const block = alignedTracks(
            rows,
            gapY,
            blockSize,
            style.alignContent,
          );
          const physical = (i: number, b: number, is: number, bs: number) => {
            const inlineOffset = rtl ? inlineSize - i - is : i;
            const blockOffset = reverseBlock ? blockSize - b - bs : b;
            return {
              left: startX + (vertical ? blockOffset : inlineOffset) + "px",
              top: startY + (vertical ? inlineOffset : blockOffset) + "px",
              width: (vertical ? bs : is) + "px",
              height: (vertical ? is : bs) + "px",
            };
          };
          // Cull offscreen tracks before creating the Cartesian product.
          const scrollport = host
            .closest(".canvas-area__scroll")
            ?.getBoundingClientRect();
          const visible = {
            left: Math.max(0, scrollport?.left ?? 0),
            top: Math.max(0, scrollport?.top ?? 0),
            right: Math.min(
              window.innerWidth,
              scrollport?.right ?? window.innerWidth,
            ),
            bottom: Math.min(
              window.innerHeight,
              scrollport?.bottom ?? window.innerHeight,
            ),
          };
          const positions = (sizes: number[], offset: number, gap: number) => {
            let start = offset;
            return sizes.map((size, index) => {
              const result = { start, size, index };
              start += size + gap;
              return result;
            });
          };
          const large = columns.length * rows.length > 400;
          const intersects = (bounds: ReturnType<typeof physical>) => {
            const left = rect.left + parseFloat(bounds.left);
            const top = rect.top + parseFloat(bounds.top);
            return (
              left + parseFloat(bounds.width) >= visible.left &&
              left <= visible.right &&
              top + parseFloat(bounds.height) >= visible.top &&
              top <= visible.bottom
            );
          };
          const inlineTracks = positions(columns, inline.offset, inline.gap);
          const blockTracks = positions(rows, block.offset, block.gap);
          gridNavigation = {
            rows: rows.length,
            columns: columns.length,
            vertical,
            reverseInline: rtl,
            reverseBlock,
            hit(x, y) {
              const current = selected.getBoundingClientRect();
              const i = vertical
                ? y - current.top - startY
                : x - current.left - startX;
              const b = vertical
                ? x - current.left - startX
                : y - current.top - startY;
              const locate = (
                tracks: typeof inlineTracks,
                coordinate: number,
              ) => {
                let lo = 0,
                  hi = tracks.length - 1;
                while (lo <= hi) {
                  const mid = (lo + hi) >>> 1;
                  const track = tracks[mid];
                  if (coordinate < track.start) hi = mid - 1;
                  else if (coordinate >= track.start + track.size) lo = mid + 1;
                  else return mid + 1;
                }
                return 0;
              };
              const column = locate(inlineTracks, rtl ? inlineSize - i : i);
              const row = locate(blockTracks, reverseBlock ? blockSize - b : b);
              return row && column ? row + ":" + column : null;
            },
            reveal(row, column) {
              const i = inlineTracks[column - 1],
                b = blockTracks[row - 1];
              if (!i || !b) return;
              const bounds = physical(i.start, b.start, i.size, b.size);
              const viewport = host.closest(".canvas-area__scroll");
              if (!viewport) return;
              const element = selected.getBoundingClientRect();
              const left = element.left + parseFloat(bounds.left);
              const top = element.top + parseFloat(bounds.top);
              const right = left + parseFloat(bounds.width);
              const bottom = top + parseFloat(bounds.height);
              const port = viewport.getBoundingClientRect();
              viewport.scrollBy({
                left:
                  left < port.left
                    ? left - port.left
                    : right > port.right
                      ? right - port.right
                      : 0,
                top:
                  top < port.top
                    ? top - port.top
                    : bottom > port.bottom
                      ? bottom - port.bottom
                      : 0,
              });
            },
          };
          const visibleInline = inlineTracks.filter(
            (track) =>
              !large ||
              intersects(physical(track.start, 0, track.size, blockSize)),
          );
          const visibleBlock = blockTracks.filter(
            (track) =>
              !large ||
              intersects(physical(0, track.start, inlineSize, track.size)),
          );
          // Dense grids use axis strips rather than a Cartesian product of
          // cell nodes. Hit testing and keyboard navigation still use all tracks.
          if (visibleInline.length * visibleBlock.length > 1600) {
            const stride = Math.max(
              1,
              Math.ceil((visibleInline.length + visibleBlock.length) / 800),
            );
            const strip = (
              bounds: ReturnType<typeof physical>,
              property: string,
              gap: number,
            ) => {
              const node = document.createElement("div");
              node.className = "studio-flex-gap";
              node.dataset.property = property;
              if (!gap) node.classList.add("is-zero");
              Object.assign(node.style, bounds);
              outline.append(node);
            };
            visibleInline.forEach((track, index) => {
              if (index % stride || track.index === columns.length - 1) return;
              if (gapX || onEditProperties) {
                const size = gapX || 6;
                strip(
                  physical(
                    track.start + track.size + (inline.gap - size) / 2,
                    block.offset,
                    size,
                    Math.max(0, blockSize - block.offset),
                  ),
                  "column-gap",
                  gapX,
                );
              }
            });
            visibleBlock.forEach((track, index) => {
              if (index % stride || track.index === rows.length - 1) return;
              if (gapY || onEditProperties) {
                const size = gapY || 6;
                strip(
                  physical(
                    inline.offset,
                    track.start + track.size + (block.gap - size) / 2,
                    Math.max(0, inlineSize - inline.offset),
                    size,
                  ),
                  "row-gap",
                  gapY,
                );
              }
            });
            const anchor = selection.activeCell?.split(":").map(Number);
            const end = selection.rangeEnd?.split(":").map(Number) ?? anchor;
            if (anchor && end) {
              const firstRow = blockTracks[Math.min(anchor[0], end[0]) - 1];
              const lastRow = blockTracks[Math.max(anchor[0], end[0]) - 1];
              const firstCol = inlineTracks[Math.min(anchor[1], end[1]) - 1];
              const lastCol = inlineTracks[Math.max(anchor[1], end[1]) - 1];
              if (firstRow && lastRow && firstCol && lastCol) {
                const range = document.createElement("div");
                range.className =
                  "studio-grid-cell is-active studio-grid-range";
                range.dataset.row = String(anchor[0]);
                range.dataset.column = String(anchor[1]);
                range.textContent =
                  "Rows " +
                  (firstRow.index + 1) +
                  "–" +
                  (lastRow.index + 1) +
                  " · Columns " +
                  (firstCol.index + 1) +
                  "–" +
                  (lastCol.index + 1);
                Object.assign(
                  range.style,
                  physical(
                    firstCol.start,
                    firstRow.start,
                    lastCol.start + lastCol.size - firstCol.start,
                    lastRow.start + lastRow.size - firstRow.start,
                  ),
                );
                outline.append(range);
              }
            }
          } else
            visibleBlock.forEach(({ size: height, start: y, index: row }) => {
              visibleInline.forEach(
                ({ size: width, start: x, index: column }) => {
                  const cell = document.createElement("div");
                  cell.className = "studio-grid-cell";
                  cell.dataset.row = String(row + 1);
                  cell.dataset.column = String(column + 1);
                  const key = `${row + 1}:${column + 1}`;
                  const anchor = selection.activeCell?.split(":").map(Number);
                  const end =
                    selection.rangeEnd?.split(":").map(Number) ?? anchor;
                  const inRange =
                    anchor &&
                    end &&
                    row + 1 >= Math.min(anchor[0], end[0]) &&
                    row + 1 <= Math.max(anchor[0], end[0]) &&
                    column + 1 >= Math.min(anchor[1], end[1]) &&
                    column + 1 <= Math.max(anchor[1], end[1]);
                  if (selection.activeCell === key || inRange) {
                    cell.classList.add("is-active");
                    cell.textContent = `Row ${row + 1} · Column ${column + 1}`;
                  }
                  Object.assign(cell.style, physical(x, y, width, height));
                  outline.append(cell);
                  if (
                    column < columns.length - 1 &&
                    (gapX > 0 || onEditProperties)
                  ) {
                    const gap = document.createElement("div");
                    gap.className = "studio-flex-gap";
                    gap.dataset.property = "column-gap";
                    if (!gapX) gap.classList.add("is-zero");
                    const hitSize = gapX || 6;
                    Object.assign(
                      gap.style,
                      physical(
                        x + width + (inline.gap - hitSize) / 2,
                        y,
                        hitSize,
                        height,
                      ),
                    );
                    outline.append(gap);
                  }
                  if (row < rows.length - 1 && (gapY > 0 || onEditProperties)) {
                    const gap = document.createElement("div");
                    gap.className = "studio-flex-gap";
                    gap.dataset.property = "row-gap";
                    if (!gapY) gap.classList.add("is-zero");
                    const hitSize = gapY || 6;
                    Object.assign(
                      gap.style,
                      physical(
                        x,
                        y + height + (block.gap - hitSize) / 2,
                        width,
                        hitSize,
                      ),
                    );
                    outline.append(gap);
                  }
                },
              );
            });
        }
      }
      if (
        style &&
        ["flex", "inline-flex"].includes(style.display) &&
        [
          "horizontal-tb",
          "vertical-rl",
          "vertical-lr",
          "sideways-rl",
          "sideways-lr",
        ].includes(style.writingMode)
      ) {
        const row = style.flexDirection.startsWith("row");
        const verticalWriting = style.writingMode !== "horizontal-tb";
        const horizontal = row !== verticalWriting;
        const mainStart = (r: DOMRect) => (horizontal ? r.left : r.top);
        const mainEnd = (r: DOMRect) => (horizontal ? r.right : r.bottom);
        const crossStart = (r: DOMRect) => (horizontal ? r.top : r.left);
        const crossEnd = (r: DOMRect) => (horizontal ? r.bottom : r.right);
        // Use order-modified document order and the physical main-axis direction.
        // A wrapped line restarts along the main axis even when cross alignment
        // gives its items disjoint border boxes.
        const inlineReverse =
          (style.direction === "rtl") !== (style.writingMode === "sideways-lr");
        const blockReverse = style.writingMode.endsWith("-rl");
        const mainReverse =
          (row ? inlineReverse : blockReverse) !==
          style.flexDirection.endsWith("-reverse");
        const items = getLayoutItems(selected)
          .map((item, index) => {
            const bounds = item.getBoundingClientRect();
            const computed = getComputedStyle(item);
            const margin = (side: string) =>
              parseFloat(computed.getPropertyValue("margin-" + side)) || 0;
            const left = bounds.left - margin("left");
            const top = bounds.top - margin("top");
            const right = bounds.right + margin("right");
            const bottom = bounds.bottom + margin("bottom");
            return {
              index,
              order: parseInt(computed.order, 10) || 0,
              bounds,
              outer: new DOMRect(
                left,
                top,
                Math.max(0, right - left),
                Math.max(0, bottom - top),
              ),
            };
          })
          .filter((item) => item.bounds.width > 0 && item.bounds.height > 0)
          .sort((a, b) => a.order - b.order || a.index - b.index);
        const lines: DOMRect[][] = [];
        let previous: DOMRect | null = null;
        for (const { outer } of items) {
          // Negative margins can overlap items without creating a new line.
          const crossOverlap =
            previous &&
            crossStart(outer) < crossEnd(previous) - 1 &&
            crossEnd(outer) > crossStart(previous) + 1;
          const backwards =
            previous &&
            (mainReverse
              ? mainEnd(outer) > mainEnd(previous) + 1
              : mainStart(outer) < mainStart(previous) - 1);
          const mainOverlap =
            previous &&
            mainStart(outer) < mainEnd(previous) - 1 &&
            mainEnd(outer) > mainStart(previous) + 1;
          const restart =
            previous && (backwards || (mainOverlap && !crossOverlap));
          if (!lines.length || (style.flexWrap !== "nowrap" && restart))
            lines.push([]);
          lines[lines.length - 1].push(outer);
          previous = outer;
        }
        lines.sort(
          (a, b) =>
            Math.min(...a.map(crossStart)) - Math.min(...b.map(crossStart)),
        );
        const gapBand = (
          main: number,
          cross: number,
          mainSize: number,
          crossSize: number,
          property: string,
          zero = false,
        ) => {
          if (mainSize <= 0 || crossSize <= 0) return;
          const gap = document.createElement("div");
          gap.className = "studio-flex-gap";
          gap.dataset.property = property;
          if (zero) gap.classList.add("is-zero");
          Object.assign(gap.style, {
            left: (horizontal ? main : cross) - rect.left + "px",
            top: (horizontal ? cross : main) - rect.top + "px",
            width: (horizontal ? mainSize : crossSize) + "px",
            height: (horizontal ? crossSize : mainSize) + "px",
          });
          outline.append(gap);
        };
        const mainProperty = row ? "column-gap" : "row-gap";
        const crossProperty = row ? "row-gap" : "column-gap";
        const contentWidth =
          selected.clientWidth -
          (parseFloat(style.paddingLeft) || 0) -
          (parseFloat(style.paddingRight) || 0);
        const contentHeight =
          selected.clientHeight -
          (parseFloat(style.paddingTop) || 0) -
          (parseFloat(style.paddingBottom) || 0);
        const resolveGap = (property: string, size: number) => {
          const value = style.getPropertyValue(property);
          return value.endsWith("%")
            ? ((parseFloat(value) || 0) * size) / 100
            : parseFloat(value) || 0;
        };
        const mainGap = resolveGap(
          mainProperty,
          horizontal ? contentWidth : contentHeight,
        );
        const crossGap = resolveGap(
          crossProperty,
          horizontal ? contentHeight : contentWidth,
        );
        for (const line of lines) {
          line.sort((a, b) => mainStart(a) - mainStart(b));
          for (let i = 1; i < line.length; i++) {
            const previous = line[i - 1],
              next = line[i];
            const distance = mainStart(next) - mainEnd(previous);
            const zero = mainGap === 0 && distance >= 0 && !!onEditProperties;
            const size = zero ? 6 : Math.min(mainGap, distance);
            const start = Math.min(crossStart(previous), crossStart(next));
            const end = Math.max(crossEnd(previous), crossEnd(next));
            gapBand(
              mainEnd(previous) + (distance - size) / 2,
              start,
              size,
              end - start,
              mainProperty,
              zero,
            );
          }
        }
        for (let i = 1; i < lines.length; i++) {
          const previous = Math.max(...lines[i - 1].map(crossEnd));
          const next = Math.min(...lines[i].map(crossStart));
          const zero = crossGap === 0 && next >= previous && !!onEditProperties;
          const size = zero ? 6 : Math.min(crossGap, next - previous);
          const start = Math.min(
            ...lines[i - 1].map(mainStart),
            ...lines[i].map(mainStart),
          );
          const end = Math.max(
            ...lines[i - 1].map(mainEnd),
            ...lines[i].map(mainEnd),
          );
          gapBand(
            start,
            previous + (next - previous - size) / 2,
            end - start,
            size,
            crossProperty,
            zero,
          );
        }
      }
      const label = document.createElement("span");
      label.className = "studio-selection-size";
      label.textContent = `${Math.round(rect.width)} × ${Math.round(rect.height)}`;
      outline.append(label);
      for (const corner of ["tl", "tr", "bl", "br"]) {
        const marker = document.createElement("i");
        marker.className = "studio-selection-corner " + corner;
        if (onEditProperties) {
          marker.dataset.property = "width,height";
          marker.dataset.corner = corner;
        }
        outline.append(marker);
      }
      // The guides themselves receive roving focus; decorative duplicates stay
      // out of the accessibility tree. No extra property controls are added.
      const guides = Array.from(
        outline.querySelectorAll<HTMLElement>(
          ".studio-box-band, .studio-zero-spacing, .studio-flex-gap",
        ),
      );
      const unique = new Map<string, HTMLElement>();
      for (const guide of guides) {
        const property = handleKey(guide);
        if (!onEditProperties || !property || unique.has(property)) {
          guide.setAttribute("aria-hidden", "true");
          continue;
        }
        unique.set(property, guide);
        guide.tabIndex = -1;
        guide.setAttribute("role", "slider");
        guide.setAttribute(
          "aria-label",
          property.replaceAll("-", " ") + " visual guide",
        );
        guide.setAttribute(
          "aria-orientation",
          /left|right|column-gap/.test(property) ? "horizontal" : "vertical",
        );
        const raw = style?.getPropertyValue(property).trim() ?? "";
        const value =
          raw === "normal"
            ? 0
            : /^-?\d+(?:\.\d+)?px$/.test(raw)
              ? parseFloat(raw)
              : NaN;
        if (Number.isFinite(value)) {
          guide.setAttribute("aria-valuenow", String(value));
          guide.setAttribute(
            "aria-valuemin",
            String(
              property.startsWith("margin-") ? Math.min(-10000, value) : 0,
            ),
          );
          guide.setAttribute("aria-valuemax", String(Math.max(10000, value)));
          guide.setAttribute("aria-valuetext", value + " pixels");
        } else {
          guide.setAttribute("role", "button");
          guide.setAttribute("aria-disabled", "true");
          guide.setAttribute(
            "aria-label",
            property.replaceAll("-", " ") + " visual guide, unresolved value",
          );
        }
      }
      if (keyboardHandle) {
        const handle = unique.get(keyboardHandle);
        if (handle) {
          handle.classList.add("is-keyboard-active");
          if (restoreGuideFocus) handle.focus({ preventScroll: true });
        } else {
          keyboardHandle = null;
          keyboardHandleRef.current.property = null;
          if (restoreGuideFocus) host.focus({ preventScroll: true });
        }
      }
    };
    const schedule = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    redrawRef.current = schedule;
    const hover = (event: Event) => {
      hovered = findEditorElementFromEvent(event);
      schedule();
    };
    const leave = () => {
      hovered = null;
      schedule();
    };
    const observer = new ResizeObserver(schedule);
    observer.observe(host);
    if (selected) observer.observe(selected);
    shadow.addEventListener("pointermove", hover);
    host.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", schedule, true);
    window.addEventListener("resize", schedule);
    schedule();

    const cellAt = (event: MouseEvent) =>
      gridNavigation?.hit(event.clientX, event.clientY) ?? null;
    let drag: {
      id: number;
      x: number;
      y: number;
      anchor: string;
      previous: string | null;
      previousEnd: string | null;
    } | null = null;
    let suppressClick = false;
    const down = (event: PointerEvent) => {
      if (spacingDrag || drag || marquee || !event.isPrimary) return;
      suppressClick = false;
      if (event.button === 0) {
        keyboardHandle = null;
        keyboardHandleRef.current.property = null;
        host.setAttribute("aria-label", "Layout preview canvas");
        host.focus({ preventScroll: true });
        schedule();
      }
      if (
        event.button === 0 &&
        !event.shiftKey &&
        onEditProperties &&
        selected
      ) {
        const band = Array.from(
          overlay.querySelectorAll<HTMLElement>(
            event.altKey
              ? ".studio-zero-spacing, .studio-box-band, .studio-flex-gap"
              : ".studio-selection-corner[data-property]",
          ),
        ).find((node) => {
          const rect = node.getBoundingClientRect();
          return (
            event.clientX >= rect.left &&
            event.clientX < rect.right &&
            event.clientY >= rect.top &&
            event.clientY < rect.bottom
          );
        });
        const property = band?.dataset.property;
        if (property) {
          const style = getComputedStyleForElement(selected);
          if (!style) return;
          const properties = property.split(",").map((property) => {
            const initial = parseFloat(style.getPropertyValue(property)) || 0;
            const verticalWriting = style.writingMode !== "horizontal-tb";
            const isGap = property === "column-gap" || property === "row-gap";
            const inline = property === "column-gap";
            const axis: "x" | "y" = isGap
              ? inline !== verticalWriting
                ? "x"
                : "y"
              : /^(width|padding-left|padding-right|margin-left|margin-right)$/.test(
                    property,
                  )
                ? "x"
                : "y";
            let direction =
              (property === "width" && band?.dataset.corner?.endsWith("l")) ||
              (property === "height" && band?.dataset.corner?.startsWith("t"))
                ? -1
                : 1;
            if (isGap) {
              const flex =
                style.display === "flex" || style.display === "inline-flex";
              const mainAxis =
                flex && style.flexDirection.startsWith("row") === inline;
              const reverse = inline
                ? (style.direction === "rtl") !==
                  (style.writingMode === "sideways-lr")
                : style.writingMode.endsWith("-rl");
              direction =
                reverse !==
                (flex &&
                  (mainAxis
                    ? style.flexDirection.endsWith("reverse")
                    : style.flexWrap === "wrap-reverse"))
                  ? -1
                  : 1;
            }
            return {
              property,
              initial,
              value: initial,
              direction,
              axis,
              original: selected.style.getPropertyValue(property),
              priority: selected.style.getPropertyPriority(property),
            };
          });
          spacingDrag = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            properties,
          };
          event.preventDefault();
          host.setPointerCapture(event.pointerId);
          schedule();
          return;
        }
      }
      if (event.button === 0 && event.altKey && event.shiftKey) {
        marquee = {
          id: event.pointerId,
          x: event.clientX,
          y: event.clientY,
          endX: event.clientX,
          endY: event.clientY,
        };
        event.preventDefault();
        host.setPointerCapture(event.pointerId);
        schedule();
        return;
      }
      if (
        event.button !== 0 ||
        !event.shiftKey ||
        event.ctrlKey ||
        event.metaKey
      )
        return;
      const cell = cellAt(event);
      if (!cell) return;
      drag = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        anchor: cell,
        previous: selection.activeCell,
        previousEnd: selection.rangeEnd,
      };
      event.preventDefault();
      host.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (spacingDrag?.id === event.pointerId) {
        for (const item of spacingDrag.properties) {
          const side = item.property.split("-")[1];
          const dx = event.clientX - spacingDrag.x;
          const dy = event.clientY - spacingDrag.y;
          const axisDelta = item.axis === "x" ? dx : dy;
          const delta =
            side === "left" || side === "top" ? -axisDelta : axisDelta;
          const direction = item.property.startsWith("padding")
            ? -1
            : item.direction;
          item.value = constrainedSize(
            item.property,
            resizeValue(
              item.property,
              Math.round(item.initial + direction * delta),
            ),
          );
          selected?.style.setProperty(
            item.property,
            item.value + "px",
            "important",
          );
        }
        schedule();
        return;
      }
      if (marquee?.id === event.pointerId) {
        marquee.endX = event.clientX;
        marquee.endY = event.clientY;
        schedule();
        return;
      }
      if (!drag || drag.id !== event.pointerId) return;
      if (
        Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 4 &&
        !suppressClick
      )
        return;
      suppressClick = true;
      selection.activeCell = drag.anchor;
      selection.rangeEnd = drag.anchor;
      const cell = cellAt(event);
      if (cell) selection.rangeEnd = cell;
      schedule();
    };
    const finish = (event: PointerEvent) => {
      if (spacingDrag?.id === event.pointerId) {
        const edit = spacingDrag;
        spacingDrag = null;
        restoreDrag(edit);
        schedule();
        suppressClick = true;
        if (host.hasPointerCapture(event.pointerId))
          host.releasePointerCapture(event.pointerId);
        if (event.type === "pointerup") {
          const changes = Object.fromEntries(
            edit.properties
              .filter((item) => item.value !== item.initial)
              .map((item) => [item.property, item.value + "px"]),
          );
          if (Object.keys(changes).length) onEditProperties?.(changes);
        }
        return;
      }
      if (marquee?.id === event.pointerId) {
        if (event.type === "pointerup") {
          const left = Math.min(marquee.x, event.clientX),
            right = Math.max(marquee.x, event.clientX);
          const top = Math.min(marquee.y, event.clientY),
            bottom = Math.max(marquee.y, event.clientY);
          additional.clear();
          if (right - left >= 4 && bottom - top >= 4) {
            const matches = Array.from(
              shadow.querySelectorAll<HTMLElement>("[data-editor-id]"),
            ).filter((item) => {
              const bounds = item.getBoundingClientRect();
              return (
                bounds.width > 0 &&
                bounds.height > 0 &&
                bounds.left >= left &&
                bounds.right <= right &&
                bounds.top >= top &&
                bounds.bottom <= bottom
              );
            });
            matches
              .filter(
                (item) =>
                  item !== selected &&
                  !matches.some(
                    (parent) =>
                      parent !== item &&
                      parent !== selected &&
                      parent.contains(item),
                  ),
              )
              .forEach((item) => {
                const id = item.getAttribute(
                  "data-editor-id",
                ) as EditorNodeId | null;
                if (id) additional.add(id);
              });
          }
        }
        marquee = null;
        suppressClick = true;
        if (host.hasPointerCapture(event.pointerId))
          host.releasePointerCapture(event.pointerId);
        schedule();
        return;
      }
      if (!drag || drag.id !== event.pointerId) return;
      if (event.type !== "pointerup") {
        selection.activeCell = drag.previous;
        selection.rangeEnd = drag.previousEnd;
      } else if (!suppressClick) {
        selection.activeCell =
          selection.activeCell === drag.anchor && !selection.rangeEnd
            ? null
            : drag.anchor;
        selection.rangeEnd = null;
      }
      suppressClick = true;
      drag = null;
      if (host.hasPointerCapture(event.pointerId))
        host.releasePointerCapture(event.pointerId);
      schedule();
    };
    host.addEventListener("pointerdown", down);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerup", finish);
    host.addEventListener("pointercancel", finish);
    host.addEventListener("lostpointercapture", finish);
    const clickHandler = (event: Event) => {
      if (suppressClick) {
        suppressClick = false;
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      if (event instanceof MouseEvent && event.shiftKey && selected) {
        const cell = cellAt(event);
        if (cell) {
          event.preventDefault();
          event.stopPropagation();
          const key = cell;
          if (event.ctrlKey || event.metaKey) {
            selection.activeCell ??= key;
            selection.rangeEnd = key;
          } else {
            selection.activeCell =
              selection.activeCell === key && !selection.rangeEnd ? null : key;
            selection.rangeEnd = null;
          }
          schedule();
          return;
        }
      }
      const target = findEditorElementFromEvent(event);

      if (!target) return;
      if (event instanceof MouseEvent && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        event.stopPropagation();
        const id = target.getAttribute("data-editor-id") as EditorNodeId | null;
        if (!id) return;
        if (target === selected || additional.has(id)) additional.delete(id);
        else additional.add(id);
        schedule();
        return;
      }
      additional.clear();
      selection.activeCell = null;
      selection.rangeEnd = null;
      schedule();

      const parent =
        target.parentElement?.closest<HTMLElement>("[data-editor-id]");
      const chosen =
        event instanceof MouseEvent && event.altKey && parent ? parent : target;
      const id = chosen.getAttribute("data-editor-id") as EditorNodeId | null;

      if (!id) return;

      event.preventDefault();
      event.stopPropagation();

      onSelect(id);
    };

    const keyHandler = (event: KeyboardEvent) => {
      // Only handle shortcuts on the canvas itself, not authored inputs.
      const target = event.composedPath()[0];
      if (
        target !== host &&
        !(
          target instanceof HTMLElement &&
          overlay.contains(target) &&
          target.dataset.property
        )
      )
        return;
      if (event.key === "Tab") {
        keyboardHandle = null;
        keyboardHandleRef.current.property = null;
        return;
      }
      if (event.key !== "Escape") {
        if (
          !spacingDrag &&
          !drag &&
          !marquee &&
          selected &&
          onEditProperties &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.altKey
        ) {
          // Enter cycles existing visual spacing guides; arrows move the active
          // guide. Tab remains free to leave the canvas.
          if (event.key === "Enter") {
            const handles = [
              ...new Set(
                Array.from(
                  overlay.querySelectorAll<HTMLElement>(
                    ".studio-box-band, .studio-zero-spacing, .studio-flex-gap",
                  ),
                  handleKey,
                ).filter(Boolean),
              ),
            ];
            if (handles.length) {
              const index = keyboardHandle
                ? handles.indexOf(keyboardHandle)
                : -1;
              keyboardHandle =
                handles[
                  (index +
                    (event.shiftKey && index >= 0 ? handles.length - 1 : 1)) %
                    handles.length
                ];
              keyboardHandleRef.current.property = keyboardHandle;
              requestGuideFocus = true;
              event.preventDefault();
              schedule();
              return;
            }
          }
          if (keyboardHandle && /^Arrow(Left|Right|Up|Down)$/.test(event.key)) {
            const style = getComputedStyleForElement(selected);
            const property = keyboardHandle;
            const raw = style?.getPropertyValue(property).trim() ?? "";
            const initial =
              raw === "normal"
                ? 0
                : /^-?\d+(?:\.\d+)?px$/.test(raw)
                  ? parseFloat(raw)
                  : NaN;
            if (Number.isFinite(initial)) {
              const step = event.shiftKey ? 10 : 1;
              const requested =
                initial +
                (event.key === "ArrowLeft" || event.key === "ArrowUp"
                  ? -step
                  : step);
              const next = property.startsWith("margin-")
                ? requested
                : Math.max(0, requested);
              if (next !== initial)
                onEditProperties({ [property]: next + "px" });
            }
            event.preventDefault();
            return;
          }
        }
        if (
          event.shiftKey &&
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          !spacingDrag &&
          !drag &&
          !marquee &&
          ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(
            event.key,
          )
        ) {
          if (gridNavigation) {
            const {
              rows,
              columns,
              vertical,
              reverseInline,
              reverseBlock,
              reveal,
            } = gridNavigation;
            const normalize = (key: string | null) => {
              const [r, c] = (key ?? "1:1").split(":").map(Number);
              return [
                Math.max(1, Math.min(rows, r || 1)),
                Math.max(1, Math.min(columns, c || 1)),
              ];
            };
            const anchor = normalize(selection.activeCell);
            const current = normalize(
              selection.rangeEnd ?? selection.activeCell,
            );
            const horizontal =
              event.key === "ArrowLeft" || event.key === "ArrowRight";
            const sign =
              event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
            const inlineAxis = horizontal !== vertical;
            const index = inlineAxis ? 1 : 0;
            current[index] = Math.max(
              1,
              Math.min(
                inlineAxis ? columns : rows,
                current[index] +
                  sign * ((inlineAxis ? reverseInline : reverseBlock) ? -1 : 1),
              ),
            );
            selection.activeCell = anchor.join(":");
            selection.rangeEnd = current.join(":");
            reveal(current[0], current[1]);
            event.preventDefault();
            schedule();
            return;
          }
        }
        if (
          !event.altKey &&
          !event.ctrlKey &&
          !event.metaKey &&
          !event.shiftKey &&
          !spacingDrag &&
          !drag &&
          !marquee &&
          [
            "ArrowUp",
            "ArrowDown",
            "ArrowLeft",
            "ArrowRight",
            "Home",
            "End",
          ].includes(event.key)
        ) {
          const elements = Array.from(
            shadow.querySelectorAll<HTMLElement>(
              "#preview-root [data-editor-id]",
            ),
          ).filter((element) => {
            const bounds = element.getBoundingClientRect();
            return (
              bounds.width > 0 &&
              bounds.height > 0 &&
              getComputedStyle(element).visibility === "visible"
            );
          });
          const index = selected ? elements.indexOf(selected) : -1;
          const target =
            event.key === "Home"
              ? elements[0]
              : event.key === "End"
                ? elements.at(-1)
                : event.key === "ArrowLeft"
                  ? selected?.parentElement?.closest<HTMLElement>(
                      "[data-editor-id]",
                    )
                  : event.key === "ArrowRight"
                    ? selected
                      ? elements.find(
                          (element) =>
                            element !== selected && selected.contains(element),
                        )
                      : elements[0]
                    : event.key === "ArrowUp"
                      ? elements[index - 1]
                      : elements[index + 1];
          event.preventDefault();
          const id = target?.getAttribute("data-editor-id") as
            EditorNodeId | null | undefined;
          if (target && id && elements.includes(target)) onSelect(id);
          return;
        }
        if (
          !selected ||
          !onEditProperties ||
          spacingDrag ||
          drag ||
          marquee ||
          event.ctrlKey ||
          event.metaKey ||
          !event.altKey
        )
          return;
        const property = ["ArrowLeft", "ArrowRight"].includes(event.key)
          ? "width"
          : ["ArrowUp", "ArrowDown"].includes(event.key)
            ? "height"
            : null;
        if (!property) return;
        const style = getComputedStyleForElement(selected);
        const initial = parseFloat(style?.getPropertyValue(property) ?? "");
        if (!Number.isFinite(initial)) return;
        const step = event.shiftKey ? 10 : 1;
        const delta =
          event.key === "ArrowLeft" || event.key === "ArrowUp" ? -step : step;
        event.preventDefault();
        const next = constrainedSize(
          property,
          resizeValue(property, initial + delta),
        );
        if (next !== initial) onEditProperties({ [property]: next + "px" });
        return;
      }
      if (keyboardHandle && !spacingDrag && !drag && !marquee) {
        host.focus({ preventScroll: true });
        keyboardHandle = null;
        keyboardHandleRef.current.property = null;
        host.setAttribute("aria-label", "Layout preview canvas");
        event.preventDefault();
        schedule();
        return;
      }
      if (spacingDrag) {
        const edit = spacingDrag;
        spacingDrag = null;
        restoreDrag(edit);
        if (host.hasPointerCapture(edit.id))
          host.releasePointerCapture(edit.id);
      }
      if (drag && host.hasPointerCapture(drag.id))
        host.releasePointerCapture(drag.id);
      if (marquee && host.hasPointerCapture(marquee.id))
        host.releasePointerCapture(marquee.id);
      drag = null;
      marquee = null;
      selection.activeCell = null;
      selection.rangeEnd = null;
      additional.clear();
      suppressClick = true;
      event.preventDefault();
      schedule();
    };
    host.addEventListener("keydown", keyHandler);
    shadow.addEventListener("click", clickHandler);

    return () => {
      host.setAttribute("aria-label", "Layout preview canvas");
      host.removeEventListener("keydown", keyHandler);
      shadow.removeEventListener("click", clickHandler);
      host.removeEventListener("pointerdown", down);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerup", finish);
      host.removeEventListener("pointercancel", finish);
      host.removeEventListener("lostpointercapture", finish);

      if (spacingDrag) {
        restoreDrag(spacingDrag);
        if (host.hasPointerCapture(spacingDrag.id))
          host.releasePointerCapture(spacingDrag.id);
      }
      if (drag && host.hasPointerCapture(drag.id))
        host.releasePointerCapture(drag.id);
      if (marquee && host.hasPointerCapture(marquee.id))
        host.releasePointerCapture(marquee.id);
      shadow.removeEventListener("pointermove", hover);
      host.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", schedule, true);
      window.removeEventListener("resize", schedule);
      observer.disconnect();
      cancelAnimationFrame(frame);
      redrawRef.current = null;
      if (shadow.activeElement && overlay.contains(shadow.activeElement))
        host.focus({ preventScroll: true });
      overlay.remove();
    };
  }, [
    canvasSelection,
    onSelectionChange,
    html,
    css,
    selectedId,
    theme,
    onSelect,
    onEditProperties,
    onSelectedElement,
  ]);

  return (
    <div
      ref={hostRef}
      className="preview-shadow-host"
      tabIndex={0}
      aria-label="Layout preview canvas"
      aria-keyshortcuts="Enter Shift+Enter Escape ArrowLeft ArrowRight ArrowUp ArrowDown Home End Shift+ArrowLeft Shift+ArrowRight Shift+ArrowUp Shift+ArrowDown Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown Alt+Shift+ArrowLeft Alt+Shift+ArrowRight Alt+Shift+ArrowUp Alt+Shift+ArrowDown"
    />
  );
}
