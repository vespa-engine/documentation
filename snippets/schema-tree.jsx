// The tree of schema elements on the schema reference, with every element
// linking to its section.
//
//   import { SchemaTree } from "/snippets/schema-tree.jsx";
//
//   <SchemaTree />                   the full outline, in the page
//   <Panel>
//     <SchemaTree variant="panel" /> a compact tree in the right sidebar
//   </Panel>
//
// Both layouts read TREE below. Each line is an element name followed by
// the anchor it links to. Two spaces of indentation per level. A line that
// starts with "type " is a field type: the page shows those on one line.
//
// The styles are in the <style> element below, with plain class names,
// because Mintlify only adds its Tailwind prefix to some class names.
// not-prose keeps the site's list and link styles out of the tree.

const TREE = `
schema #schema
  document #document
    struct #struct
      field #field
        match #match
    field #field
      type array<type> #array
      type bool #bool
      type byte #byte
      type double #double
      type float #float
      type int #int
      type long #long
      type map<key-type,value-type> #map
      type position #position
      type predicate #predicate
      type raw #raw
      type reference<document-type> #reference
      type string #string
      type struct-name #struct-name
      type tensor(dimension-1,...,dimension-N) #tensor
      type uri #uri
      type weightedset<element-type> #weightedset
      alias #alias
      attribute #attribute
        distance-metric #distance-metric
      bolding #bolding
      dictionary #dictionary
      fast-search-map-field #fast-search-map-field
      id #id
      index #index
        hnsw #hnsw
      indexing #indexing
      linguistics #linguistics
      match #match
      normalizing #normalizing
      query-command #query-command
      rank #rank
      rank-type #rank-type
      sorting #sorting
      stemming #stemming
      struct-field #struct-field
        indexing #indexing
        match #match
        query-command #query-command
        struct-field #struct-field
        summary #summary
        summary-to (deprecated) #summary-to
      summary #summary
      summary-to (deprecated) #summary-to
      weight #weight
      weightedset #weightedset-properties
    compression #compression
  index #index
  field #field
  fieldset #fieldset
  rank-profile #rank-profile
    diversity #diversity
      attribute #diversity-attribute
      min-groups #diversity-min-groups
    match-phase #match-phase
      attribute #match-phase-attribute
      order #match-phase-order
      total-max-hits #match-phase-total-max-hits
      max-hits #match-phase-max-hits
    first-phase #first-phase
      total-keep-rank-count #total-keep-rank-count
      keep-rank-count #keep-rank-count
      rank-score-drop-limit #rank-score-drop-limit
      expression #expression
    second-phase #second-phase
      expression #expression
      rank-score-drop-limit #secondphase-rank-score-drop-limit
      total-rerank-count #secondphase-total-rerank-count
      rerank-count #secondphase-rerank-count
    global-phase #global-phase
      expression #expression
      rerank-count #globalphase-rerank-count
      rank-score-drop-limit #globalphase-rank-score-drop-limit
    function [name] #function-rank
    inputs #inputs
    constants #constants
    onnx-model #onnx-model
    significance #significance
    rank-properties #rank-properties
    sort-features #sort-features
    match-features #match-features
    mutate #mutate
      on-match #on-match
      on-first-phase #on-first-phase
      on-second-phase #on-second-phase
      on-summary #on-summary
    summary-features #summary-features
    rank-features #rank-features
    ignore-default-rank-features #ignore-default-rank-features
    num-threads-per-search #num-threads-per-search
    num-search-partitions #num-search-partitions
    min-hits-per-thread #min-hits-per-thread
    termwise-limit #termwise-limit
    post-filter-threshold #post-filter-threshold
    approximate-threshold #approximate-threshold
    filter-first-threshold #filter-first-threshold
    filter-first-exploration #filter-first-exploration
    exploration-slack #exploration-slack
    target-hits-max-adjustment-factor #target-hits-max-adjustment-factor
    filter-threshold #filter-threshold
    rank #rank
      filter-threshold #rank-filter-threshold
      element-gap #rank-element-gap
    rank-type #rank-type
    weakand #weakand
      stopword-limit #weakand-stopword-limit
      adjust-target #weakand-adjust-target
      allow-drop-all #weakand-allow-drop-all
    rank-profile (inner) #rank-profile
  constant #constant
  onnx-model #onnx-model
  stemming #stemming
  documentid #documentid
  document-summary #document-summary
    summary #summary
  import field #import-field
  raw-as-base64-in-summary #raw-as-base64-in-summary
`;

const parseTree = (text) => {
  const root = { children: [] };
  const stack = [{ depth: -1, node: root }];
  let key = 0;
  for (const line of text.split("\n")) {
    if (!line.trim()) continue;
    const depth = (line.length - line.trimStart().length) / 2;
    let rest = line.trim();
    const isType = rest.startsWith("type ");
    if (isType) rest = rest.slice(5);
    const hash = rest.lastIndexOf(" #");
    const node = {
      key: key++,
      name: rest.slice(0, hash),
      href: rest.slice(hash + 1),
      isType,
      children: [],
    };
    while (stack[stack.length - 1].depth >= depth) stack.pop();
    stack[stack.length - 1].node.children.push(node);
    stack.push({ depth, node });
  }
  return root.children;
};

const ROOTS = parseTree(TREE);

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

const FLAT = flatten(ROOTS);
const ENTRY = new Map(FLAT.map((entry) => [entry.node.key, entry]));

const TreePanel = () => {
  // schema and its direct children start open
  const [open, setOpen] = useState(() => new Set([ROOTS[0].key]));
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
  }, []);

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
        {ROOTS.map((node) => (
          <PanelNode key={node.key} node={node} open={open} toggle={toggle} active={active} select={select} />
        ))}
      </ul>
    </nav>
  );
};

export const SchemaTree = ({ variant }) => {
  if (variant === "panel") return <TreePanel />;
  return (
    <nav className="not-prose vespa-tree vespa-tree-page" aria-label="Schema elements">
      <style>{STYLE}</style>
      <ul>
        {ROOTS.map((node) => (
          <PageNode key={node.key} node={node} />
        ))}
      </ul>
    </nav>
  );
};
