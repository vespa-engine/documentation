// The tree of schema elements on the schema reference, with every element
// linking to its section. The page defines the tree; this file only draws it.
//
//   import { SchemaTree, SchemaElement, FieldType, SchemaTreePanel } from "/snippets/schema-tree.jsx";
//
//   <SchemaTree>
//     <SchemaElement name="schema">
//       <SchemaElement name="document">
//         <SchemaElement name="field">
//           <FieldType name="array<type>" href="#array" />
//           <SchemaElement name="attribute" />
//         </SchemaElement>
//       </SchemaElement>
//     </SchemaElement>
//   </SchemaTree>
//
//   <Panel>
//     <SchemaTreePanel />
//   </Panel>
//
// SchemaTree draws the full outline in the page. SchemaTreePanel draws a
// compact, collapsible copy of the same tree, for the right sidebar; it has
// no children of its own and shows the tree that SchemaTree defines.
//
// SchemaElement  An element. name is shown; href is the section it links to
//                and defaults to "#" followed by the name.
// FieldType      A field type, with the same attributes. The page shows the
//                field types of an element on one line.
//
// The styles are in the <style> element below, with plain class names,
// because Mintlify only adds its Tailwind prefix to some class names.
// not-prose keeps the site's list and link styles out of the tree.

// These only mark up the tree. SchemaTree reads them and draws everything.
// Code in this file must not refer to these two by name, as in
// element.type === SchemaElement: Mintlify then drops the children of
// SchemaTree from the page. Elements are recognized by function name instead.
export const SchemaElement = () => null;
export const FieldType = () => null;

const asList = (children) => {
  if (children === null || children === undefined || children === false) return [];
  return Array.isArray(children) ? children.flat(Infinity) : [children];
};

const typeName = (element) =>
  typeof element.type === "function" ? element.type.displayName || element.type.name || "" : "";

// Mintlify wraps each component in the page in a boundary component whose
// name prop is the component's name and whose only child is the component
// itself. Look through that wrapper to the SchemaElement or FieldType.
const unwrap = (element) => {
  if (!element || typeof element !== "object" || !element.props) return null;
  const name = typeName(element);
  if (name === "SchemaElement" || name === "FieldType") return element;
  const inner = asList(element.props.children).filter((child) => child && typeof child === "object");
  if (inner.length === 1 && typeName(inner[0]) === element.props.name) return unwrap(inner[0]);
  return null;
};

const isFieldType = (element) => typeName(element) === "FieldType";

// Turn the SchemaElement and FieldType children into plain nodes. Keys follow
// the order of the tree, so they stay the same from one render to the next.
const readTree = (children) => {
  let key = 0;
  const read = (list) =>
    asList(list)
      .map(unwrap)
      .filter((element) => element && element.props.name)
      .map((element) => ({
        key: key++,
        name: element.props.name,
        href: element.props.href || `#${element.props.name}`,
        isType: isFieldType(element),
        children: read(element.props.children),
      }));
  return read(children);
};

const STYLE = `
.vespa-tree { font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.85rem; line-height: 1.7; }
nav.vespa-tree ul { list-style: none !important; margin: 0 !important; padding: 0 !important; }
nav.vespa-tree ul ul { margin-left: 0.45rem !important; padding-left: 0.9rem !important; border-left: 1px solid rgb(209 213 219) !important; }
nav.vespa-tree li, #content-area nav.vespa-tree li, #content-area nav.vespa-tree ul > li { margin: 0 !important; padding: 0 !important; }
nav.vespa-tree li::before, nav.vespa-tree li::marker { content: none !important; display: none !important; }
nav.vespa-tree a { border-bottom: none !important; text-decoration: none; color: inherit; font-weight: inherit; }
nav.vespa-tree a:hover { text-decoration: underline; }
nav.vespa-tree .vespa-tree-types { display: flex; flex-wrap: wrap; column-gap: 0.75rem; color: rgb(107 114 128); padding-left: 1.35rem; }
nav.vespa-tree .vespa-tree-types a { color: inherit; overflow-wrap: anywhere; }
.vespa-tree-page { margin: 1.5rem 0; padding: 1rem 1.25rem; border: 1px solid rgb(229 231 235); border-radius: 0.75rem; }
.vespa-tree-panel { font-size: 0.8rem; padding-right: 0.25rem; }
.vespa-tree-panel .vespa-tree-title { font-family: var(--font-sans, inherit); font-weight: 600; margin-bottom: 0.4rem; }
.vespa-tree-panel button { all: unset; cursor: pointer; width: 1rem; display: inline-block; color: rgb(156 163 175); }
.vespa-tree-panel .vespa-tree-spacer { width: 1rem; display: inline-block; }
.vespa-tree-panel .vespa-tree-active { font-weight: 700; color: var(--primary-light, inherit); }
/* Below the width where Mintlify shows a right sidebar, it puts the Panel at the top of
   the page instead. The page has the full tree further down, so leave the Panel out. */
@media (max-width: 1279px) { nav.vespa-tree-panel { display: none; } }
html.dark nav.vespa-tree ul ul { border-left-color: rgb(55 65 81) !important; }
html.dark .vespa-tree-page { border-color: rgb(55 65 81); }
html.dark nav.vespa-tree .vespa-tree-types { color: rgb(156 163 175); }
`;

const PageNode = ({ node }) => {
  const types = node.children.filter((child) => child.isType);
  const children = node.children.filter((child) => !child.isType);
  return (
    <li>
      <a href={node.href}>{node.name}</a>
      {types.length > 0 && (
        <span className="vespa-tree-types">
          <span>types:</span>
          {types.map((type) => (
            <a key={type.key} href={type.href}>
              {type.name}
            </a>
          ))}
        </span>
      )}
      {children.length > 0 && (
        <ul>
          {children.map((child) => (
            <PageNode key={child.key} node={child} />
          ))}
        </ul>
      )}
    </li>
  );
};

const PanelNode = ({ node, open, toggle, active, select }) => {
  const children = node.children.filter((child) => !child.isType);
  const isOpen = open.has(node.key);
  return (
    <li>
      {children.length > 0 ? (
        <button
          type="button"
          aria-expanded={isOpen}
          aria-label={`${isOpen ? "Collapse" : "Expand"} ${node.name}`}
          onClick={() => toggle(node.key)}
        >
          {isOpen ? "▾" : "▸"}
        </button>
      ) : (
        <span className="vespa-tree-spacer" />
      )}
      <a
        href={node.href}
        className={active === node.key ? "vespa-tree-active" : undefined}
        onClick={() => select(node.key)}
      >
        {node.name}
      </a>
      {children.length > 0 && isOpen && (
        <ul>
          {children.map((child) => (
            <PanelNode key={child.key} node={child} open={open} toggle={toggle} active={active} select={select} />
          ))}
        </ul>
      )}
    </li>
  );
};

// Every node with its ancestors, in page order, for following the reader.
const flatten = (nodes, ancestors = [], out = []) => {
  for (const node of nodes) {
    if (node.isType) continue;
    out.push({ node, ancestors });
    flatten(node.children, [...ancestors, node.key], out);
  }
  return out;
};

const TreePanel = ({ roots }) => {
  const FLAT = useMemo(() => flatten(roots), [roots]);
  const ENTRY = useMemo(() => new Map(FLAT.map((entry) => [entry.node.key, entry])), [FLAT]);

  // schema and its direct children start open
  const [open, setOpen] = useState(() => new Set(roots.length ? [roots[0].key] : []));
  const [active, setActive] = useState(null);

  // Several tree nodes link to the same section, such as the three field
  // nodes. Remember which one the reader clicked, so that one is marked and
  // opened rather than the first one in the tree.
  const clicked = useRef(null);
  const activeKey = useRef(null);

  const openPath = (entry) =>
    setOpen((previous) => {
      if (entry.ancestors.every((key) => previous.has(key))) return previous;
      const next = new Set(previous);
      entry.ancestors.forEach((key) => next.add(key));
      return next;
    });

  const mark = (entry) => {
    activeKey.current = entry ? entry.node.key : null;
    setActive(activeKey.current);
    if (entry) openPath(entry);
  };

  const select = (key) => {
    clicked.current = key;
    mark(ENTRY.get(key));
  };

  const toggle = (key) =>
    setOpen((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  useEffect(() => {
    // Mark the element whose section the reader is in, and open its ancestors.
    // For a section that several nodes link to, prefer the node the reader
    // clicked, then the node already marked, then the first one in the tree.
    const byId = new Map();
    for (const entry of FLAT) {
      const id = decodeURIComponent(entry.node.href.slice(1));
      if (!byId.has(id)) {
        const element = document.getElementById(id);
        if (!element) continue;
        // A section counts as reached when its top is at or above the point a
        // link jumps it to: its scroll margin, which Mintlify sets to the
        // height of the banner and navigation bar.
        const margin = parseFloat(getComputedStyle(element).scrollMarginTop) || 0;
        byId.set(id, { element, entries: [], limit: Math.max(margin, 100) + 8 });
      }
      byId.get(id).entries.push(entry);
    }
    const sections = [...byId.values()];
    const update = () => {
      let current = null;
      let best = -Infinity;
      for (const section of sections) {
        const top = section.element.getBoundingClientRect().top;
        if (top <= section.limit && top > best) {
          best = top;
          current = section;
        }
      }
      // Right after a click, keep the clicked node marked while its target is
      // still near the top. Row anchors have no scroll margin, so a jump puts
      // them above a heading that would otherwise count as further along.
      const picked = clicked.current !== null && ENTRY.get(clicked.current);
      if (picked) {
        const section = byId.get(decodeURIComponent(picked.node.href.slice(1)));
        const top = section ? section.element.getBoundingClientRect().top : -Infinity;
        if (top > -40 && top <= section.limit) {
          if (activeKey.current !== clicked.current) mark(picked);
          return;
        }
      }
      if (!current) return mark(null);
      const keys = current.entries.map((entry) => entry.node.key);
      const key = keys.includes(clicked.current)
        ? clicked.current
        : keys.includes(activeKey.current)
          ? activeKey.current
          : keys[0];
      if (key !== activeKey.current) mark(ENTRY.get(key));
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [FLAT, ENTRY]);

  // Keep the marked element visible when the tree is taller than the sidebar.
  // The tree has no scroll area of its own: Mintlify's Panel box scrolls it.
  // Scroll that box, not the page, so the reader stays where they are.
  const navRef = useRef(null);
  useEffect(() => {
    const nav = navRef.current;
    const box = nav && nav.parentElement;
    const link = nav && nav.querySelector(".vespa-tree-active");
    if (!box || !link) return;
    const boxRect = box.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (linkRect.top < boxRect.top + 24) box.scrollTop -= boxRect.top + 24 - linkRect.top;
    else if (linkRect.bottom > boxRect.bottom - 24) box.scrollTop += linkRect.bottom - boxRect.bottom + 24;
  }, [active, open]);

  return (
    <nav ref={navRef} className="not-prose vespa-tree vespa-tree-panel" aria-label="Schema elements">
      <style>{STYLE}</style>
      <div className="vespa-tree-title">Schema elements</div>
      <ul>
        {roots.map((node) => (
          <PanelNode key={node.key} node={node} open={open} toggle={toggle} active={active} select={select} />
        ))}
      </ul>
    </nav>
  );
};

// SchemaTree hands its tree to SchemaTreePanel through the window, since the
// two sit in different places on the page.
const TREE_EVENT = "vespa-schema-tree";

// Show the tree that SchemaTree on the same page defines.
export const SchemaTreePanel = () => {
  const [roots, setRoots] = useState(null);
  useEffect(() => {
    const read = () => setRoots(window.vespaSchemaTree || null);
    read();
    window.addEventListener(TREE_EVENT, read);
    return () => window.removeEventListener(TREE_EVENT, read);
  }, []);
  if (!roots || roots.length === 0) return null;
  return <TreePanel roots={roots} />;
};

export const SchemaTree = ({ children }) => {
  const roots = readTree(children);
  const signature = JSON.stringify(roots);
  useEffect(() => {
    window.vespaSchemaTree = JSON.parse(signature);
    window.dispatchEvent(new Event(TREE_EVENT));
  }, [signature]);
  return (
    <nav className="not-prose vespa-tree vespa-tree-page" aria-label="Schema elements">
      <style>{STYLE}</style>
      <ul>
        {roots.map((node) => (
          <PageNode key={node.key} node={node} />
        ))}
      </ul>
    </nav>
  );
};
