// The tree of schema elements on the schema reference, with every element
// linking to its section. The page defines the tree; this file only draws it.
//
//   import { SchemaTree, Item, FieldType, SchemaTreePanel } from "/snippets/schema-tree.jsx";
//
//   <SchemaTree>
//     <Item name="schema">
//       <Item name="document">
//         <Item name="field">
//           <FieldType name="array<type>" href="#array" />
//           <Item name="attribute" />
//         </Item>
//       </Item>
//     </Item>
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
// Item       A schema element. name is shown; href is the section it links
//            to and defaults to "#" followed by the name.
// FieldType  A field type, with the same attributes. Field types are not
//            shown in the trees; the sidebar filter finds them.
//
// An Item can also have occurs: how many times the element can appear in its
// parent, written 0-1, 0-n, 1 or 1-n. ElementSummary shows it.
//
// ElementPath is a breadcrumb that goes just above an element's heading.
// ElementSummary sits at the top of the section, after a one-line summary.
// It shows, from the tree, what the element can be in, how often it occurs
// and what it can contain. Its children, if any, say what changing the
// element costs.
//
//   <ElementPath name="attribute" />
//
//   ## attribute
//
//   Sets how a field's attribute is stored.
//
//   <ElementSummary name="attribute">
//   [Restart needed](#changes-that-require-restart-but-not-re-feed) for most settings.
//   </ElementSummary>
//
// name is the section's anchor, as in an Item's href without the "#".
// SectionLabel is a small label for a group in a section, such as Settings
// or Example: <SectionLabel>Example</SectionLabel>

// These only mark up the tree. SchemaTree reads them and draws everything.
// Code in this file must not refer to these two by name, as in
// element.type === Item: Mintlify then drops the children of
// SchemaTree from the page. Elements are recognized by function name instead.
export const Item = () => null;
export const FieldType = () => null;

const asList = (children) => {
  if (children === null || children === undefined || children === false) return [];
  return Array.isArray(children) ? children.flat(Infinity) : [children];
};

const typeName = (element) =>
  typeof element.type === "function" ? element.type.displayName || element.type.name || "" : "";

// Mintlify wraps each component in the page in a boundary component whose
// name prop is the component's name and whose only child is the component
// itself. Look through that wrapper to the Item or FieldType.
const unwrap = (element) => {
  if (!element || typeof element !== "object" || !element.props) return null;
  const name = typeName(element);
  if (name === "Item" || name === "FieldType") return element;
  const inner = asList(element.props.children).filter((child) => child && typeof child === "object");
  if (inner.length === 1 && typeName(inner[0]) === element.props.name) return unwrap(inner[0]);
  return null;
};

const isFieldType = (element) => typeName(element) === "FieldType";

// Turn the Item and FieldType children into plain nodes. Keys follow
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
        occurs: element.props.occurs || "",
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
.vespa-tree-page { margin: 1.5rem 0; padding: 1rem 1.25rem; border: 1px solid rgb(229 231 235); border-radius: 0.75rem; }
.vespa-tree-panel { font-size: 0.8rem; padding-right: 0.25rem; }
.vespa-tree-panel .vespa-tree-title { font-family: var(--font-sans, inherit); font-weight: 600; margin-bottom: 0.4rem; }
.vespa-tree-panel button { all: unset; cursor: pointer; width: 1rem; display: inline-block; color: rgb(156 163 175); }
.vespa-tree-panel .vespa-tree-spacer { width: 1rem; display: inline-block; }
.vespa-tree-panel .vespa-tree-active { font-weight: 700; color: var(--primary-light, inherit); }
.vespa-tree-panel .vespa-tree-filter { box-sizing: border-box; width: 100%; margin: 0 0 0.5rem; padding: 0.3rem 0.5rem; font: inherit; font-family: var(--font-sans, inherit); border: 1px solid rgb(209 213 219); border-radius: 0.375rem; background: transparent; color: inherit; }
/* The focus ring is drawn inside the input: the Panel box scrolls, and clips anything
   drawn outside its edges, and the input touches its left edge. */
.vespa-tree-panel .vespa-tree-filter:focus { outline: none; border-color: rgb(107 114 128); box-shadow: inset 0 0 0 1px rgb(107 114 128); }
.vespa-tree-panel .vespa-tree-none { font-family: var(--font-sans, inherit); color: rgb(107 114 128); }
.vespa-tree-panel .vespa-tree-context { color: rgb(107 114 128); }
.vespa-tree-panel mark.vespa-tree-match { background: rgb(254 240 138); color: inherit; border-radius: 2px; padding: 0; }
.vespa-tree-panel .vespa-tree-type { color: rgb(107 114 128); font-style: italic; }
/* Below the width where Mintlify shows a right sidebar, it puts the Panel at the top of
   the page instead. The page has the full tree further down, so leave the Panel out. */
@media (max-width: 1279px) { nav.vespa-tree-panel { display: none; } }
.vespa-summary { margin: 0.5rem 0 1.25rem; font-size: 0.875rem; line-height: 1.6; }
.vespa-path { font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.75rem; line-height: 1rem; min-height: 1rem; color: rgb(107 114 128); margin: 2.5rem 0 -2.25rem; }
.vespa-path a { color: inherit; text-decoration: none; border-bottom: none !important; }
.vespa-path a:hover { text-decoration: underline; }
.vespa-summary dl { display: grid; grid-template-columns: max-content 1fr; column-gap: 1rem; row-gap: 0.25rem; margin: 0; padding: 0.6rem 0.9rem; border-radius: 0.5rem; background: rgb(249 250 251); }
.vespa-summary dt { color: rgb(107 114 128); }
.vespa-summary dd { margin: 0; min-width: 0; }
.vespa-summary .vespa-summary-code { font-family: var(--font-mono, ui-monospace, monospace); font-size: 0.8rem; }
/* Links look like the site's own: text color with a line under it. */
.vespa-summary a { color: inherit; text-decoration: none; border-bottom: 1px solid rgb(209 213 219) !important; }
.vespa-summary a:hover { border-bottom-color: currentColor !important; }
.vespa-summary .vespa-summary-changes a { border-bottom-color: currentColor !important; }
.vespa-summary dd p, .vespa-summary dd [data-as="p"] { margin: 0 !important; display: inline; }
.vespa-summary .vespa-summary-changes code { font-size: 0.8em; }
.vespa-label { margin: 1.75rem 0 0.75rem; font-size: 0.75rem; font-weight: 600; letter-spacing: 0.05em; text-transform: uppercase; color: rgb(107 114 128); }
html.dark .vespa-summary dl { background: rgb(255 255 255 / 0.04); }
html.dark .vespa-summary a { border-bottom-color: rgb(75 85 99) !important; }
html.dark .vespa-path, html.dark .vespa-summary dt, html.dark .vespa-label { color: rgb(156 163 175); }
html.dark nav.vespa-tree ul ul { border-left-color: rgb(55 65 81) !important; }
html.dark .vespa-tree-page { border-color: rgb(55 65 81); }
html.dark .vespa-tree-panel .vespa-tree-filter { border-color: rgb(75 85 99); }
html.dark .vespa-tree-panel .vespa-tree-filter:focus { border-color: rgb(156 163 175); box-shadow: inset 0 0 0 1px rgb(156 163 175); }
html.dark .vespa-tree-panel mark.vespa-tree-match { background: rgb(113 63 18); }
`;

const PageNode = ({ node }) => {
  const children = node.children.filter((child) => !child.isType);
  return (
    <li>
      <a href={node.href}>{node.name}</a>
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

// The name with the part that matches the filter marked.
const highlight = (name, query) => {
  const at = query ? name.toLowerCase().indexOf(query) : -1;
  if (at < 0) return name;
  return [
    name.slice(0, at),
    <mark key="match" className="vespa-tree-match">
      {name.slice(at, at + query.length)}
    </mark>,
    name.slice(at + query.length),
  ];
};

// filter is null, or the query and the keys of the nodes to show: the ones
// that match and their ancestors. While filtering, every shown branch is
// open, and field types are shown too, so they can be found.
const PanelNode = ({ node, open, toggle, active, select, filter }) => {
  const children = filter
    ? node.children.filter((child) => filter.shown.has(child.key))
    : node.children.filter((child) => !child.isType);
  const isOpen = filter ? children.length > 0 : open.has(node.key);
  const isContext = filter && !node.name.toLowerCase().includes(filter.query);
  const classes = [
    active === node.key ? "vespa-tree-active" : "",
    isContext ? "vespa-tree-context" : "",
    node.isType ? "vespa-tree-type" : "",
  ].filter(Boolean).join(" ");
  return (
    <li>
      {children.length > 0 && !filter ? (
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
      <a href={node.href} className={classes || undefined} onClick={() => select(node.key)}>
        {filter ? highlight(node.name, filter.query) : node.name}
      </a>
      {children.length > 0 && isOpen && (
        <ul>
          {children.map((child) => (
            <PanelNode
              key={child.key}
              node={child}
              open={open}
              toggle={toggle}
              active={active}
              select={select}
              filter={filter}
            />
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

// Every node, field types included, with its ancestors, for the filter.
const flattenAll = (nodes, ancestors = [], out = []) => {
  for (const node of nodes) {
    out.push({ node, ancestors });
    flattenAll(node.children, [...ancestors, node.key], out);
  }
  return out;
};

const TreePanel = ({ roots }) => {
  const FLAT = useMemo(() => flatten(roots), [roots]);
  const ENTRY = useMemo(() => new Map(FLAT.map((entry) => [entry.node.key, entry])), [FLAT]);

  const ALL = useMemo(() => flattenAll(roots), [roots]);
  const [query, setQuery] = useState("");
  const filter = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const matches = ALL.filter((entry) => entry.node.name.toLowerCase().includes(q));
    const shown = new Set();
    for (const entry of matches) {
      shown.add(entry.node.key);
      entry.ancestors.forEach((key) => shown.add(key));
    }
    return { query: q, shown, matches };
  }, [ALL, query]);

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
    const entry = ENTRY.get(key);
    if (!entry) return; // a field type: just follow the link
    clicked.current = key;
    mark(entry);
  };

  const onFilterKey = (event) => {
    if (event.key === "Escape") {
      setQuery("");
    } else if (event.key === "Enter" && filter && filter.matches.length > 0) {
      event.preventDefault();
      const first = filter.matches[0].node;
      select(first.key);
      window.location.hash = first.href;
    }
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
      <input
        type="search"
        className="vespa-tree-filter"
        placeholder="Filter elements"
        aria-label="Filter schema elements"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={onFilterKey}
      />
      {filter && filter.matches.length === 0 ? (
        <div className="vespa-tree-none">No matching elements</div>
      ) : (
        <ul>
          {roots
            .filter((node) => !filter || filter.shown.has(node.key))
            .map((node) => (
              <PanelNode
                key={node.key}
                node={node}
                open={open}
                toggle={toggle}
                active={active}
                select={select}
                filter={filter}
              />
            ))}
        </ul>
      )}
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

// Every place in the tree whose href is the given one, with its ancestors.
const findPlaces = (nodes, href, ancestors = [], out = []) => {
  for (const node of nodes) {
    if (node.isType) continue;
    if (node.href === href) out.push({ node, ancestors });
    findPlaces(node.children, href, [...ancestors, node], out);
  }
  return out;
};

const uniqueByHref = (nodes) => {
  const seen = new Set();
  return nodes.filter((node) => (seen.has(node.href) ? false : seen.add(node.href)));
};

const OCCURS = { "0-1": "zero or one", "0-n": "zero or more", "1": "exactly one", "1-n": "one or more" };

// Links to the given nodes, separated by commas. Use it as a component:
// Mintlify turns snippet functions that return elements into components,
// so calling one as a plain function breaks.
const LinkList = ({ nodes }) => (
  <>
    {nodes.map((node, i) => (
      <span key={node.key}>
        {i > 0 && ", "}
        <a href={node.href}>{node.name}</a>
      </span>
    ))}
  </>
);

// The places in the tree with the given section anchor, once the tree on the
// page has been read.
const usePlaces = (name) => {
  const [roots, setRoots] = useState(null);
  useEffect(() => {
    const read = () => setRoots(window.vespaSchemaTree || null);
    read();
    window.addEventListener(TREE_EVENT, read);
    return () => window.removeEventListener(TREE_EVENT, read);
  }, []);
  return roots ? findPlaces(roots, `#${name}`) : [];
};

// The path to an element, as a breadcrumb above its heading. Where the
// element is in several places, the one with the most children is shown.
export const ElementPath = ({ name }) => {
  const places = usePlaces(name);
  const main = [...places].sort((a, b) => b.node.children.length - a.node.children.length)[0];
  return (
    <div className="not-prose vespa-path">
      <style>{STYLE}</style>
      {main &&
        main.ancestors.map((ancestor) => (
          <span key={ancestor.key}>
            <a href={ancestor.href}>{ancestor.name}</a>
            {" › "}
          </span>
        ))}
    </div>
  );
};

// A summary of one element, read from the tree on the same page.
export const ElementSummary = ({ name, children }) => {
  const places = usePlaces(name);
  // The place with the most children comes first, so its children lead.
  const byChildren = [...places].sort((a, b) => b.node.children.length - a.node.children.length);
  const parents = uniqueByHref(places.map((place) => place.ancestors[place.ancestors.length - 1]).filter(Boolean));
  const contains = uniqueByHref(byChildren.flatMap((place) => place.node.children.filter((child) => !child.isType)));
  const occurs = [...new Set(places.map((place) => OCCURS[place.node.occurs] || place.node.occurs).filter(Boolean))];
  const hasChanges = asList(children).length > 0;
  return (
    <div className="not-prose vespa-summary">
      <style>{STYLE}</style>
      <dl>
        {parents.length > 0 && (
          <>
            <dt>In</dt>
            <dd className="vespa-summary-code"><LinkList nodes={parents} /></dd>
          </>
        )}
        {occurs.length > 0 && (
          <>
            <dt>Occurs</dt>
            <dd>{occurs.join(", ")}</dd>
          </>
        )}
        {contains.length > 0 && (
          <>
            <dt>Contains</dt>
            <dd className="vespa-summary-code"><LinkList nodes={contains} /></dd>
          </>
        )}
        {hasChanges && (
          <>
            <dt>Changing it</dt>
            <dd className="vespa-summary-changes">{children}</dd>
          </>
        )}
      </dl>
    </div>
  );
};

// A small label for a group in a section, such as Settings or Example.
export const SectionLabel = ({ children }) => (
  <div className="not-prose vespa-label">
    <style>{STYLE}</style>
    {children}
  </div>
);
