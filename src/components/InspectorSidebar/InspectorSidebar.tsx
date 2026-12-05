import { useCallback, type ReactNode } from "react";
import type { Rule } from "css-tree";
import { FileText, ChevronRight } from "lucide-react";
import { Inspector } from "../Inspector/Inspector";
import { useStudio } from "../../studio/StudioContext";
import "./InspectorSidebar.css";
export function InspectorSidebar({
  title = "Inspector",
  footer,
}: {
  title?: string;
  footer?: ReactNode;
}) {
  const {
    document,
    selectionSnapshot,
    selectedElement,
    computed,
    preferredRule,
    previewSelection,
    editDeclaration,
    editSelectedElements,
    resetDeclaration,
  } = useStudio();
  const batch = selectionSnapshot.additional.size > 0;
  const change = useCallback((rule: Rule | null, property: string, value: string) => {
    if (batch) editSelectedElements(property, value);
    else editDeclaration(rule, property, value);
  }, [batch, editSelectedElements, editDeclaration]);
  const reset = useCallback((rule: Rule | null, property: string) => {
    if (batch) editSelectedElements(property, null);
    else resetDeclaration(rule, property);
  }, [batch, editSelectedElements, resetDeclaration]);
  return (
    <aside className="studio-inspector" aria-label="Layout inspector">
      <div className="inspector-sidebar-heading">{title}</div>
      {selectionSnapshot.additional.size > 0 && <p role="status" className="inspector-selection-summary">{selectionSnapshot.additional.size + 1} elements selected · editing selected elements (inline overrides)</p>}
      <div className="inspector-content">
        <Inspector
          key={JSON.stringify([document.selectedNodeId, ...selectionSnapshot.additional])}
          cssAst={document.cssAst}
          revision={document.revision}
          selectedElement={selectedElement}
          computed={computed}
          preferredRule={preferredRule}
          layout={previewSelection?.layout ?? null}
          onChange={change}
          onReset={reset}
        />
      </div>
      {footer}
    </aside>
  );
}

export function AboutLayout({
  title,
  description,
  targetTab,
  onNavigate,
}: {
  title: string;
  description: string;
  targetTab: string;
  onNavigate: (id: string) => void;
}) {
  return (
    <button className="about-layout" onClick={() => onNavigate(targetTab)}>
      <span className="about-icon">
        <FileText size={21} />
      </span>
      <span>
        <strong>{title}</strong>
        <small>{description}</small>
      </span>
      <ChevronRight size={15} />
    </button>
  );
}
