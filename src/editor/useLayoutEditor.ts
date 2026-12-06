import { useCallback, useMemo, useRef, useState } from "react";
import type { Rule } from "css-tree";
import {
  appendRuleWithDeclaration,
  formatCss,
  generateCss,
  getMatchingRules,
  parseDeclarationList,
  resolveDeclarations,
  parseCssSource,
  removeDeclaration,
  setDeclaration,
} from "./css";
import { createEditorDocument } from "./document";
import {
  findElementByEditorId,
  firstElementId,
  parseHtmlSource,
  preferredSelector,
  serializeHtml,
  serializePreviewHtml,
} from "./html";
import type {
  ComputedSnapshot,
  EditorDocument,
  EditorNodeId,
  PresetSource,
  SourceError,
} from "./types";
import {
  BORDER_FIELDS,
  BORDER_RADIUS_FIELDS,
} from "../components/Inspector/CSSFields";
import type {
  CanvasSelection,
  SelectedPreviewElement,
} from "../components/Preview/Preview";

const COMPUTED_PROPERTIES = [
  "display",
  "position",
  "flex-direction",
  "flex-wrap",
  "flex-grow",
  "flex-shrink",
  "flex-basis",
  "order",
  "justify-content",
  "align-items",
  "align-content",
  "align-self",
  "grid-template-columns",
  "grid-template-rows",
  "grid-auto-flow",
  "grid-auto-columns",
  "grid-auto-rows",
  "grid-column",
  "grid-row",
  "grid-area",
  "justify-items",
  "justify-self",
  "gap",
  "width",
  "height",
  "min-width",
  "padding",
  "margin",
  "min-height",
  "max-width",
  "max-height",
  "overflow",
  "background",
  "border",
  "border-radius",
  ...BORDER_FIELDS.map(({ property }) => property),
  ...BORDER_RADIUS_FIELDS.map(({ property }) => property),
  "box-shadow",
  "clip-path",
  "opacity",
  "color",
  "font-size",
  "font-weight",
  "line-height",
  "text-align",
];

export function useLayoutEditor(initialPreset: PresetSource) {
  const [document, setDocument] = useState<EditorDocument>(() =>
    createEditorDocument(initialPreset),
  );
  // Keep the authored/formatted editor buffer separate from the executable
  // AST. Regenerating this string from css-tree on every render minifies it and
  // can overwrite Monaco while the user is typing.
  // Shared selection survives preview remounts; IDs never retain detached DOM nodes.
  const canvasSelection = useRef<{
    primary: EditorNodeId | null;
    additional: Set<EditorNodeId>;
    activeCell: string | null;
    rangeEnd: string | null;
  }>({
    primary: null,
    additional: new Set(),
    activeCell: null,
    rangeEnd: null,
  });
  const [selectionSnapshot, setSelectionSnapshot] = useState<CanvasSelection>(
    () => ({ ...canvasSelection.current, additional: new Set() }),
  );
  const publishSelection = useCallback(() => {
    const next = canvasSelection.current;
    setSelectionSnapshot((previous) =>
      previous.primary === next.primary &&
      previous.activeCell === next.activeCell &&
      previous.rangeEnd === next.rangeEnd &&
      previous.additional.size === next.additional.size &&
      [...next.additional].every((id) => previous.additional.has(id))
        ? previous
        : { ...next, additional: new Set(next.additional) },
    );
  }, []);
  const clearCanvasSelection = () => {
    canvasSelection.current = {
      primary: null,
      additional: new Set(),
      activeCell: null,
      rangeEnd: null,
    };
    publishSelection();
  };
  const [cssSource, setCssSource] = useState(initialPreset.css.trim());
  const [selectedElement, setSelectedElement] = useState<HTMLElement | null>(
    null,
  );
  const [previewSelection, setPreviewSelection] =
    useState<SelectedPreviewElement | null>(null);
  const [computed, setComputed] = useState<ComputedSnapshot>({});
  const [sourceError, setSourceError] = useState<SourceError>(null);
  const htmlSource = useMemo(
    () => serializeHtml(document.htmlAst),
    [document.htmlAst, document.revision],
  );
  const previewHtml = useMemo(
    () => serializePreviewHtml(document.htmlAst),
    [document.htmlAst, document.revision],
  );
  const previewCss = useMemo(
    () => generateCss(document.cssAst),
    [document.cssAst, document.revision],
  );
  const selectedHastElement = useMemo(
    () => findElementByEditorId(document.htmlAst, document.selectedNodeId),
    [document.htmlAst, document.selectedNodeId, document.revision],
  );

  const preferredRule = useMemo<Rule | null>(() => {
    if (!selectedElement) return null;
    const matches = getMatchingRules(document.cssAst, selectedElement);
    return matches.at(-1)?.rule ?? null;
  }, [document.cssAst, document.revision, selectedElement]);

  const refreshComputed = useCallback(
    (selection: SelectedPreviewElement | null) => {
      const element = selection?.element ?? null;
      setPreviewSelection(selection);
      setSelectedElement(element);
      if (!element) {
        setComputed({});
        return;
      }
      const style = getComputedStyle(element);
      setComputed(
        Object.fromEntries(
          COMPUTED_PROPERTIES.map((property) => [
            property,
            style.getPropertyValue(property),
          ]),
        ),
      );
    },
    [],
  );

  const bump = useCallback(() => {
    setDocument((current) => ({ ...current, revision: current.revision + 1 }));
  }, []);

  const selectNode = useCallback(
    (id: EditorNodeId) => {
      const current = canvasSelection.current;
      current.primary = id;
      current.additional.clear();
      current.activeCell = null;
      current.rangeEnd = null;
      publishSelection();
      setDocument((current) => ({ ...current, selectedNodeId: id }));
    },
    [publishSelection],
  );

  const toggleAdditionalNode = useCallback(
    (id: EditorNodeId) => {
      const current = canvasSelection.current;
      if (!current.primary || current.primary === id) return;
      if (current.additional.has(id)) current.additional.delete(id);
      else current.additional.add(id);
      publishSelection();
    },
    [publishSelection],
  );

  const editDeclarations = useCallback(
    (rule: Rule | null, declarations: Record<string, string>) => {
      let targetRule = rule;
      let changed = false;
      for (const [property, value] of Object.entries(declarations)) {
        if (!value.trim()) continue;
        if (!targetRule) {
          const element = findElementByEditorId(
            document.htmlAst,
            document.selectedNodeId,
          );
          if (!element) return;
          targetRule = appendRuleWithDeclaration(
            document.cssAst,
            preferredSelector(element),
            property,
            value,
          );
        } else {
          setDeclaration(targetRule, property, value);
        }
        changed = true;
      }
      if (!changed) return;
      setSourceError(null);
      setCssSource(formatCss(document.cssAst));
      bump();
    },
    [bump, document.cssAst, document.htmlAst, document.selectedNodeId],
  );

  const editDeclaration = useCallback(
    (rule: Rule | null, property: string, value: string) =>
      editDeclarations(rule, { [property]: value }),
    [editDeclarations],
  );

  // Batch edits are element-scoped inline declarations, not modifications to
  // potentially shared stylesheet selectors. Editor IDs remain metadata only.
  const editSelectedElements = useCallback(
    (property: string, value: string | null, primaryOnly = false) => {
      const selection = canvasSelection.current;
      if (
        !selection.primary ||
        selection.primary !== document.selectedNodeId ||
        (!primaryOnly && !selection.additional.size)
      )
        return;
      const ids = primaryOnly
        ? [selection.primary]
        : [selection.primary, ...selection.additional];
      const updates = ids.flatMap((id) => {
        const element = findElementByEditorId(document.htmlAst, id);
        if (!element) return [];
        const original =
          typeof element.properties.style === "string"
            ? element.properties.style
            : "";
        const declarations = parseDeclarationList(original);
        const effective = resolveDeclarations(declarations);
        if (value === null && !effective[property]) return [];
        // Use the existing shorthand-aware declaration editing pipeline.
        const temporary = parseCssSource("x {" + original + "}");
        const rule = temporary.children.first;
        if (!rule || rule.type !== "Rule") return [];
        if (value === null) removeDeclaration(rule, property);
        else setDeclaration(rule, property, value);
        const next = generateCss(temporary).slice(2, -1);
        return [{ element, next, original }];
      });
      if (!updates.some((update) => update.next !== update.original)) return;
      for (const { element, next } of updates) {
        if (next) element.properties.style = next;
        else delete element.properties.style;
      }
      setSourceError(null);
      bump();
    },
    [bump, document.htmlAst, document.selectedNodeId],
  );

  const resetDeclaration = useCallback(
    (rule: Rule | null, property: string) => {
      if (!rule) return;
      removeDeclaration(rule, property);
      setSourceError(null);
      setCssSource(formatCss(document.cssAst));
      bump();
    },
    [bump, document.cssAst],
  );

  const loadPreset = (preset: PresetSource) => {
    clearCanvasSelection();
    setDocument(createEditorDocument(preset));
    setCssSource(preset.css.trim());
    setSourceError(null);
    setSelectedElement(null);
    setPreviewSelection(null);
    setComputed({});
  };

  const applyHtmlSource = (source: string) => {
    try {
      const htmlAst = parseHtmlSource(source);
      clearCanvasSelection();
      setDocument((current) => ({
        ...current,
        htmlAst,
        selectedNodeId: firstElementId(htmlAst),
        revision: current.revision + 1,
      }));
      setSourceError(null);
    } catch (error) {
      setSourceError({
        panel: "html",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  };

  const applyCssSource = (source: string) => {
    try {
      const cssAst = parseCssSource(source);
      setDocument((current) => ({
        ...current,
        cssAst,
        revision: current.revision + 1,
      }));
      setCssSource(source);
      setSourceError(null);
    } catch (error) {
      setSourceError({
        panel: "css",
        message: error instanceof Error ? error.message : String(error),
      });
    }
  };

  return {
    document,
    canvasSelection,
    selectionSnapshot,
    publishSelection,
    htmlSource,
    cssSource,
    previewHtml,
    previewCss,
    selectedElement,
    previewSelection,
    computed,
    sourceError,
    selectedHastElement,
    preferredRule,
    refreshComputed,
    selectNode,
    toggleAdditionalNode,
    editDeclaration,
    editSelectedElements,
    editDeclarations,
    resetDeclaration,
    loadPreset,
    applyHtmlSource,
    applyCssSource,
  };
}
