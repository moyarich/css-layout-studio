import { j as l } from "./jsx-runtime-u17CrQMm.js";
import { r as a, R as _ } from "./iframe-OrOvq44r.js";
import { u as Se } from "./useDebounce-BRn097aM.js";
import { c as U } from "./createLucideIcon-B4chvBw6.js";
import "./preload-helper-PPVm8Dsz.js";
const xe = U("Copy", [
  [
    "rect",
    {
      width: "14",
      height: "14",
      x: "8",
      y: "8",
      rx: "2",
      ry: "2",
      key: "17jyea",
    },
  ],
  [
    "path",
    {
      d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2",
      key: "zix9uf",
    },
  ],
]);
const Pe = U("FileText", [
  [
    "path",
    {
      d: "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",
      key: "1rqfz7",
    },
  ],
  ["path", { d: "M14 2v4a2 2 0 0 0 2 2h4", key: "tnqrlb" }],
  ["path", { d: "M10 9H8", key: "b1mrlr" }],
  ["path", { d: "M16 13H8", key: "t4e002" }],
  ["path", { d: "M16 17H8", key: "z1uh3a" }],
]);
const Te = U("Redo2", [
  ["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }],
  [
    "path",
    {
      d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13",
      key: "6uklza",
    },
  ],
]);
const Re = U("RotateCcw", [
  [
    "path",
    { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" },
  ],
  ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
]);
const Ce = U("Save", [
  [
    "path",
    {
      d: "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
      key: "1c8476",
    },
  ],
  ["path", { d: "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7", key: "1ydtos" }],
  ["path", { d: "M7 3v4a1 1 0 0 0 1 1h7", key: "t51u73" }],
]);
const Le = U("Undo2", [
  ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
  [
    "path",
    {
      d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11",
      key: "f3b9sd",
    },
  ],
]);
function se(e, t) {
  (t == null || t > e.length) && (t = e.length);
  for (var r = 0, n = Array(t); r < t; r++) n[r] = e[r];
  return n;
}
function ke(e) {
  if (Array.isArray(e)) return e;
}
function qe(e, t, r) {
  return (
    (t = Fe(t)) in e
      ? Object.defineProperty(e, t, {
          value: r,
          enumerable: !0,
          configurable: !0,
          writable: !0,
        })
      : (e[t] = r),
    e
  );
}
function ze(e, t) {
  var r =
    e == null
      ? null
      : (typeof Symbol < "u" && e[Symbol.iterator]) || e["@@iterator"];
  if (r != null) {
    var n,
      o,
      i,
      c,
      f = [],
      m = !0,
      p = !1;
    try {
      if (((i = (r = r.call(e)).next), t !== 0))
        for (
          ;
          !(m = (n = i.call(r)).done) && (f.push(n.value), f.length !== t);
          m = !0
        );
    } catch (M) {
      ((p = !0), (o = M));
    } finally {
      try {
        if (!m && r.return != null && ((c = r.return()), Object(c) !== c))
          return;
      } finally {
        if (p) throw o;
      }
    }
    return f;
  }
}
function Ne() {
  throw new TypeError(`Invalid attempt to destructure non-iterable instance.
In order to be iterable, non-array objects must have a [Symbol.iterator]() method.`);
}
function le(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    (t &&
      (n = n.filter(function (o) {
        return Object.getOwnPropertyDescriptor(e, o).enumerable;
      })),
      r.push.apply(r, n));
  }
  return r;
}
function de(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2
      ? le(Object(r), !0).forEach(function (n) {
          qe(e, n, r[n]);
        })
      : Object.getOwnPropertyDescriptors
        ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r))
        : le(Object(r)).forEach(function (n) {
            Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
          });
  }
  return e;
}
function Ie(e, t) {
  if (e == null) return {};
  var r,
    n,
    o = Ve(e, t);
  if (Object.getOwnPropertySymbols) {
    var i = Object.getOwnPropertySymbols(e);
    for (n = 0; n < i.length; n++)
      ((r = i[n]),
        t.indexOf(r) === -1 &&
          {}.propertyIsEnumerable.call(e, r) &&
          (o[r] = e[r]));
  }
  return o;
}
function Ve(e, t) {
  if (e == null) return {};
  var r = {};
  for (var n in e)
    if ({}.hasOwnProperty.call(e, n)) {
      if (t.indexOf(n) !== -1) continue;
      r[n] = e[n];
    }
  return r;
}
function Ae(e, t) {
  return ke(e) || ze(e, t) || He(e, t) || Ne();
}
function De(e, t) {
  if (typeof e != "object" || !e) return e;
  var r = e[Symbol.toPrimitive];
  if (r !== void 0) {
    var n = r.call(e, t);
    if (typeof n != "object") return n;
    throw new TypeError("@@toPrimitive must return a primitive value.");
  }
  return (t === "string" ? String : Number)(e);
}
function Fe(e) {
  var t = De(e, "string");
  return typeof t == "symbol" ? t : t + "";
}
function He(e, t) {
  if (e) {
    if (typeof e == "string") return se(e, t);
    var r = {}.toString.call(e).slice(8, -1);
    return (
      r === "Object" && e.constructor && (r = e.constructor.name),
      r === "Map" || r === "Set"
        ? Array.from(e)
        : r === "Arguments" ||
            /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(r)
          ? se(e, t)
          : void 0
    );
  }
}
function $e(e, t, r) {
  return (
    t in e
      ? Object.defineProperty(e, t, {
          value: r,
          enumerable: !0,
          configurable: !0,
          writable: !0,
        })
      : (e[t] = r),
    e
  );
}
function fe(e, t) {
  var r = Object.keys(e);
  if (Object.getOwnPropertySymbols) {
    var n = Object.getOwnPropertySymbols(e);
    (t &&
      (n = n.filter(function (o) {
        return Object.getOwnPropertyDescriptor(e, o).enumerable;
      })),
      r.push.apply(r, n));
  }
  return r;
}
function me(e) {
  for (var t = 1; t < arguments.length; t++) {
    var r = arguments[t] != null ? arguments[t] : {};
    t % 2
      ? fe(Object(r), !0).forEach(function (n) {
          $e(e, n, r[n]);
        })
      : Object.getOwnPropertyDescriptors
        ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(r))
        : fe(Object(r)).forEach(function (n) {
            Object.defineProperty(e, n, Object.getOwnPropertyDescriptor(r, n));
          });
  }
  return e;
}
function _e() {
  for (var e = arguments.length, t = new Array(e), r = 0; r < e; r++)
    t[r] = arguments[r];
  return function (n) {
    return t.reduceRight(function (o, i) {
      return i(o);
    }, n);
  };
}
function K(e) {
  return function t() {
    for (
      var r = this, n = arguments.length, o = new Array(n), i = 0;
      i < n;
      i++
    )
      o[i] = arguments[i];
    return o.length >= e.length
      ? e.apply(this, o)
      : function () {
          for (var c = arguments.length, f = new Array(c), m = 0; m < c; m++)
            f[m] = arguments[m];
          return t.apply(r, [].concat(o, f));
        };
  };
}
function te(e) {
  return {}.toString.call(e).includes("Object");
}
function Ue(e) {
  return !Object.keys(e).length;
}
function Z(e) {
  return typeof e == "function";
}
function We(e, t) {
  return Object.prototype.hasOwnProperty.call(e, t);
}
function Be(e, t) {
  return (
    te(t) || N("changeType"),
    Object.keys(t).some(function (r) {
      return !We(e, r);
    }) && N("changeField"),
    t
  );
}
function Ge(e) {
  Z(e) || N("selectorType");
}
function Ke(e) {
  (Z(e) || te(e) || N("handlerType"),
    te(e) &&
      Object.values(e).some(function (t) {
        return !Z(t);
      }) &&
      N("handlersType"));
}
function Ye(e) {
  (e || N("initialIsRequired"),
    te(e) || N("initialType"),
    Ue(e) && N("initialContent"));
}
function Ze(e, t) {
  throw new Error(e[t] || e.default);
}
var Je = {
    initialIsRequired: "initial state is required",
    initialType: "initial state should be an object",
    initialContent: "initial state shouldn't be an empty object",
    handlerType: "handler should be an object or a function",
    handlersType: "all handlers should be a functions",
    selectorType: "selector should be a function",
    changeType: "provided value of changes should be an object",
    changeField:
      'it seams you want to change a field in the state which is not specified in the "initial" state',
    default: "an unknown error accured in `state-local` package",
  },
  N = K(Ze)(Je),
  Q = { changes: Be, selector: Ge, handler: Ke, initial: Ye };
function Qe(e) {
  var t = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
  (Q.initial(e), Q.handler(t));
  var r = { current: e },
    n = K(tt)(r, t),
    o = K(et)(r),
    i = K(Q.changes)(e),
    c = K(Xe)(r);
  function f() {
    var p =
      arguments.length > 0 && arguments[0] !== void 0
        ? arguments[0]
        : function (M) {
            return M;
          };
    return (Q.selector(p), p(r.current));
  }
  function m(p) {
    _e(n, o, i, c)(p);
  }
  return [f, m];
}
function Xe(e, t) {
  return Z(t) ? t(e.current) : t;
}
function et(e, t) {
  return ((e.current = me(me({}, e.current), t)), t);
}
function tt(e, t, r) {
  return (
    Z(t)
      ? t(e.current)
      : Object.keys(r).forEach(function (n) {
          var o;
          return (o = t[n]) === null || o === void 0
            ? void 0
            : o.call(t, e.current[n]);
        }),
    r
  );
}
var rt = { create: Qe },
  nt = {
    paths: { vs: "https://cdn.jsdelivr.net/npm/monaco-editor@0.55.1/min/vs" },
  };
function ot(e) {
  return function t() {
    for (
      var r = this, n = arguments.length, o = new Array(n), i = 0;
      i < n;
      i++
    )
      o[i] = arguments[i];
    return o.length >= e.length
      ? e.apply(this, o)
      : function () {
          for (var c = arguments.length, f = new Array(c), m = 0; m < c; m++)
            f[m] = arguments[m];
          return t.apply(r, [].concat(o, f));
        };
  };
}
function at(e) {
  return {}.toString.call(e).includes("Object");
}
function it(e) {
  return (
    e || pe("configIsRequired"),
    at(e) || pe("configType"),
    e.urls ? (ut(), { paths: { vs: e.urls.monacoBase } }) : e
  );
}
function ut() {
  console.warn(ge.deprecation);
}
function ct(e, t) {
  throw new Error(e[t] || e.default);
}
var ge = {
    configIsRequired: "the configuration object is required",
    configType: "the configuration object should be an object",
    default: "an unknown error accured in `@monaco-editor/loader` package",
    deprecation: `Deprecation warning!
    You are using deprecated way of configuration.

    Instead of using
      monaco.config({ urls: { monacoBase: '...' } })
    use
      monaco.config({ paths: { vs: '...' } })

    For more please check the link https://github.com/suren-atoyan/monaco-loader#config
  `,
  },
  pe = ot(ct)(ge),
  st = { config: it },
  lt = function () {
    for (var t = arguments.length, r = new Array(t), n = 0; n < t; n++)
      r[n] = arguments[n];
    return function (o) {
      return r.reduceRight(function (i, c) {
        return c(i);
      }, o);
    };
  };
function ve(e, t) {
  return (
    Object.keys(t).forEach(function (r) {
      t[r] instanceof Object && e[r] && Object.assign(t[r], ve(e[r], t[r]));
    }),
    de(de({}, e), t)
  );
}
var dt = { type: "cancelation", msg: "operation is manually canceled" };
function ae(e) {
  var t = !1,
    r = new Promise(function (n, o) {
      (e.then(function (i) {
        return t ? o(dt) : n(i);
      }),
        e.catch(o));
    });
  return (
    (r.cancel = function () {
      return (t = !0);
    }),
    r
  );
}
var ft = ["monaco"],
  mt = rt.create({
    config: nt,
    isInitialized: !1,
    resolve: null,
    reject: null,
    monaco: null,
  }),
  he = Ae(mt, 2),
  J = he[0],
  re = he[1];
function pt(e) {
  var t = st.config(e),
    r = t.monaco,
    n = Ie(t, ft);
  re(function (o) {
    return { config: ve(o.config, n), monaco: r };
  });
}
function gt() {
  var e = J(function (t) {
    var r = t.monaco,
      n = t.isInitialized,
      o = t.resolve;
    return { monaco: r, isInitialized: n, resolve: o };
  });
  if (!e.isInitialized) {
    if ((re({ isInitialized: !0 }), e.monaco))
      return (e.resolve(e.monaco), ae(ie));
    if (window.monaco && window.monaco.editor)
      return (ye(window.monaco), e.resolve(window.monaco), ae(ie));
    lt(vt, yt)(bt);
  }
  return ae(ie);
}
function vt(e) {
  return document.body.appendChild(e);
}
function ht(e) {
  var t = document.createElement("script");
  return (e && (t.src = e), t);
}
function yt(e) {
  var t = J(function (n) {
      var o = n.config,
        i = n.reject;
      return { config: o, reject: i };
    }),
    r = ht("".concat(t.config.paths.vs, "/loader.js"));
  return (
    (r.onload = function () {
      return e();
    }),
    (r.onerror = t.reject),
    r
  );
}
function bt() {
  var e = J(function (r) {
      var n = r.config,
        o = r.resolve,
        i = r.reject;
      return { config: n, resolve: o, reject: i };
    }),
    t = window.require;
  (t.config(e.config),
    t(
      ["vs/editor/editor.main"],
      function (r) {
        var n = r.m || r;
        (ye(n), e.resolve(n));
      },
      function (r) {
        e.reject(r);
      },
    ));
}
function ye(e) {
  J().monaco || re({ monaco: e });
}
function wt() {
  return J(function (e) {
    var t = e.monaco;
    return t;
  });
}
var ie = new Promise(function (e, t) {
    return re({ resolve: e, reject: t });
  }),
  be = { config: pt, init: gt, __getMonacoInstance: wt },
  Mt = {
    wrapper: { display: "flex", position: "relative", textAlign: "initial" },
    fullWidth: { width: "100%" },
    hide: { display: "none" },
  },
  ue = Mt,
  jt = {
    container: {
      display: "flex",
      height: "100%",
      width: "100%",
      justifyContent: "center",
      alignItems: "center",
    },
  },
  Ot = jt;
function Et({ children: e }) {
  return _.createElement("div", { style: Ot.container }, e);
}
var St = Et,
  xt = St;
function Pt({
  width: e,
  height: t,
  isEditorReady: r,
  loading: n,
  _ref: o,
  className: i,
  wrapperProps: c,
}) {
  return _.createElement(
    "section",
    { style: { ...ue.wrapper, width: e, height: t }, ...c },
    !r && _.createElement(xt, null, n),
    _.createElement("div", {
      ref: o,
      style: { ...ue.fullWidth, ...(!r && ue.hide) },
      className: i,
    }),
  );
}
var Tt = Pt,
  we = a.memo(Tt);
function Rt(e) {
  a.useEffect(e, []);
}
var Me = Rt;
function Ct(e, t, r = !0) {
  let n = a.useRef(!0);
  a.useEffect(
    n.current || !r
      ? () => {
          n.current = !1;
        }
      : e,
    t,
  );
}
var x = Ct;
function Y() {}
function $(e, t, r, n) {
  return Lt(e, n) || kt(e, t, r, n);
}
function Lt(e, t) {
  return e.editor.getModel(je(e, t));
}
function kt(e, t, r, n) {
  return e.editor.createModel(t, r, n ? je(e, n) : void 0);
}
function je(e, t) {
  return e.Uri.parse(t);
}
function qt({
  original: e,
  modified: t,
  language: r,
  originalLanguage: n,
  modifiedLanguage: o,
  originalModelPath: i,
  modifiedModelPath: c,
  keepCurrentOriginalModel: f = !1,
  keepCurrentModifiedModel: m = !1,
  theme: p = "light",
  loading: M = "Loading...",
  options: S = {},
  height: j = "100%",
  width: T = "100%",
  className: C,
  wrapperProps: L = {},
  beforeMount: W = Y,
  onMount: O = Y,
}) {
  let [E, k] = a.useState(!1),
    [q, v] = a.useState(!0),
    h = a.useRef(null),
    y = a.useRef(null),
    A = a.useRef(null),
    w = a.useRef(O),
    d = a.useRef(W),
    P = a.useRef(!1);
  (Me(() => {
    let u = be.init();
    return (
      u
        .then((g) => (y.current = g) && v(!1))
        .catch(
          (g) =>
            g?.type !== "cancelation" &&
            console.error("Monaco initialization: error:", g),
        ),
      () => (h.current ? s() : u.cancel())
    );
  }),
    x(
      () => {
        if (h.current && y.current) {
          let u = h.current.getOriginalEditor(),
            g = $(y.current, e || "", n || r || "text", i || "");
          g !== u.getModel() && u.setModel(g);
        }
      },
      [i],
      E,
    ),
    x(
      () => {
        if (h.current && y.current) {
          let u = h.current.getModifiedEditor(),
            g = $(y.current, t || "", o || r || "text", c || "");
          g !== u.getModel() && u.setModel(g);
        }
      },
      [c],
      E,
    ),
    x(
      () => {
        let u = h.current.getModifiedEditor();
        u.getOption(y.current.editor.EditorOption.readOnly)
          ? u.setValue(t || "")
          : t !== u.getValue() &&
            (u.executeEdits("", [
              {
                range: u.getModel().getFullModelRange(),
                text: t || "",
                forceMoveMarkers: !0,
              },
            ]),
            u.pushUndoStop());
      },
      [t],
      E,
    ),
    x(
      () => {
        h.current?.getModel()?.original.setValue(e || "");
      },
      [e],
      E,
    ),
    x(
      () => {
        let { original: u, modified: g } = h.current.getModel();
        (y.current.editor.setModelLanguage(u, n || r || "text"),
          y.current.editor.setModelLanguage(g, o || r || "text"));
      },
      [r, n, o],
      E,
    ),
    x(
      () => {
        y.current?.editor.setTheme(p);
      },
      [p],
      E,
    ),
    x(
      () => {
        h.current?.updateOptions(S);
      },
      [S],
      E,
    ));
  let D = a.useCallback(() => {
      if (!y.current) return;
      d.current(y.current);
      let u = $(y.current, e || "", n || r || "text", i || ""),
        g = $(y.current, t || "", o || r || "text", c || "");
      h.current?.setModel({ original: u, modified: g });
    }, [r, t, o, e, n, i, c]),
    F = a.useCallback(() => {
      !P.current &&
        A.current &&
        ((h.current = y.current.editor.createDiffEditor(A.current, {
          automaticLayout: !0,
          ...S,
        })),
        D(),
        y.current?.editor.setTheme(p),
        k(!0),
        (P.current = !0));
    }, [S, p, D]);
  (a.useEffect(() => {
    E && w.current(h.current, y.current);
  }, [E]),
    a.useEffect(() => {
      !q && !E && F();
    }, [q, E, F]));
  function s() {
    let u = h.current?.getModel();
    (f || u?.original?.dispose(),
      m || u?.modified?.dispose(),
      h.current?.dispose());
  }
  return _.createElement(we, {
    width: T,
    height: j,
    isEditorReady: E,
    loading: M,
    _ref: A,
    className: C,
    wrapperProps: L,
  });
}
var zt = qt;
a.memo(zt);
function Nt(e) {
  let t = a.useRef();
  return (
    a.useEffect(() => {
      t.current = e;
    }, [e]),
    t.current
  );
}
var It = Nt,
  X = new Map();
function Vt({
  defaultValue: e,
  defaultLanguage: t,
  defaultPath: r,
  value: n,
  language: o,
  path: i,
  theme: c = "light",
  line: f,
  loading: m = "Loading...",
  options: p = {},
  overrideServices: M = {},
  saveViewState: S = !0,
  keepCurrentModel: j = !1,
  width: T = "100%",
  height: C = "100%",
  className: L,
  wrapperProps: W = {},
  beforeMount: O = Y,
  onMount: E = Y,
  onChange: k,
  onValidate: q = Y,
}) {
  let [v, h] = a.useState(!1),
    [y, A] = a.useState(!0),
    w = a.useRef(null),
    d = a.useRef(null),
    P = a.useRef(null),
    D = a.useRef(E),
    F = a.useRef(O),
    s = a.useRef(),
    u = a.useRef(n),
    g = It(i),
    I = a.useRef(!1),
    R = a.useRef(!1);
  (Me(() => {
    let b = be.init();
    return (
      b
        .then((z) => (w.current = z) && A(!1))
        .catch(
          (z) =>
            z?.type !== "cancelation" &&
            console.error("Monaco initialization: error:", z),
        ),
      () => (d.current ? G() : b.cancel())
    );
  }),
    x(
      () => {
        let b = $(w.current, e || n || "", t || o || "", i || r || "");
        b !== d.current?.getModel() &&
          (S && X.set(g, d.current?.saveViewState()),
          d.current?.setModel(b),
          S && d.current?.restoreViewState(X.get(i)));
      },
      [i],
      v,
    ),
    x(
      () => {
        d.current?.updateOptions(p);
      },
      [p],
      v,
    ),
    x(
      () => {
        !d.current ||
          n === void 0 ||
          (d.current.getOption(w.current.editor.EditorOption.readOnly)
            ? d.current.setValue(n)
            : n !== d.current.getValue() &&
              ((R.current = !0),
              d.current.executeEdits("", [
                {
                  range: d.current.getModel().getFullModelRange(),
                  text: n,
                  forceMoveMarkers: !0,
                },
              ]),
              d.current.pushUndoStop(),
              (R.current = !1)));
      },
      [n],
      v,
    ),
    x(
      () => {
        let b = d.current?.getModel();
        b && o && w.current?.editor.setModelLanguage(b, o);
      },
      [o],
      v,
    ),
    x(
      () => {
        f !== void 0 && d.current?.revealLine(f);
      },
      [f],
      v,
    ),
    x(
      () => {
        w.current?.editor.setTheme(c);
      },
      [c],
      v,
    ));
  let B = a.useCallback(() => {
    if (!(!P.current || !w.current) && !I.current) {
      F.current(w.current);
      let b = i || r,
        z = $(w.current, n || e || "", t || o || "", b || "");
      ((d.current = w.current?.editor.create(
        P.current,
        { model: z, automaticLayout: !0, ...p },
        M,
      )),
        S && d.current.restoreViewState(X.get(b)),
        w.current.editor.setTheme(c),
        f !== void 0 && d.current.revealLine(f),
        h(!0),
        (I.current = !0));
    }
  }, [e, t, r, n, o, i, p, M, S, c, f]);
  (a.useEffect(() => {
    v && D.current(d.current, w.current);
  }, [v]),
    a.useEffect(() => {
      !y && !v && B();
    }, [y, v, B]),
    (u.current = n),
    a.useEffect(() => {
      v &&
        k &&
        (s.current?.dispose(),
        (s.current = d.current?.onDidChangeModelContent((b) => {
          R.current || k(d.current.getValue(), b);
        })));
    }, [v, k]),
    a.useEffect(() => {
      if (v) {
        let b = w.current.editor.onDidChangeMarkers((z) => {
          let ne = d.current.getModel()?.uri;
          if (ne && z.find((oe) => oe.path === ne.path)) {
            let oe = w.current.editor.getModelMarkers({ resource: ne });
            q?.(oe);
          }
        });
        return () => {
          b?.dispose();
        };
      }
      return () => {};
    }, [v, q]));
  function G() {
    (s.current?.dispose(),
      j
        ? S && X.set(i, d.current.saveViewState())
        : d.current.getModel()?.dispose(),
      d.current.dispose());
  }
  return _.createElement(we, {
    width: T,
    height: C,
    isEditorReady: v,
    loading: m,
    _ref: P,
    className: L,
    wrapperProps: W,
  });
}
var At = Vt,
  Dt = a.memo(At),
  Ft = Dt;
const ce = a.forwardRef(
  (
    {
      theme: e = "vs-light",
      height: t = "520px",
      options: r,
      children: n,
      onMount: o,
      onChange: i,
      value: c,
      defaultValue: f,
      onLanguageOptionsLoaded: m,
      autoSave: p = !0,
      autoSaveDelay: M = 600,
      onSave: S,
      showToolbar: j = !0,
      formatOnLoad: T = !0,
      onFormatOnLoad: C,
      ...L
    },
    W,
  ) => {
    const O = a.useRef(null),
      E = a.useRef(c ?? f),
      k = a.useRef(null),
      q = a.useRef(null),
      v = a.useRef(null),
      h = a.useRef(!1),
      y = a.useRef([]),
      [A, w] = a.useState([]),
      d = a.useMemo(
        () => ({
          minimap: { enabled: !1 },
          fontSize: 14,
          wordWrap: "on",
          scrollBeyondLastLine: !1,
          automaticLayout: !0,
          tabSize: 2,
          formatOnType: !0,
          ...r,
        }),
        [r],
      );
    (a.useLayoutEffect(() => {
      const s = k.current;
      if (!s || typeof ResizeObserver > "u") return;
      let u = 0;
      const g = new ResizeObserver(() => {
        (cancelAnimationFrame(u),
          (u = requestAnimationFrame(() => O.current?.layout())));
      });
      return (
        g.observe(s),
        () => {
          (g.disconnect(), cancelAnimationFrame(u));
        }
      );
    }, []),
      a.useLayoutEffect(() => {
        const s = O.current;
        if (c === void 0 || !s || (T && !h.current) || s.getValue() === c)
          return;
        const u = s.getPosition();
        if ((s.setValue(c), u)) {
          const g = s.getModel(),
            I = Math.min(u.lineNumber, g?.getLineCount() ?? 1),
            R = Math.min(u.column, g?.getLineMaxColumn(I) ?? 1);
          s.setPosition({ lineNumber: I, column: R });
        }
      }, [T, c]),
      a.useLayoutEffect(
        () => () => {
          v.current !== null && window.clearTimeout(v.current);
        },
        [],
      ));
    const P = Se((s) => S?.(s), M),
      D = (s, u) => {
        (i?.(s, u), !(!p || !S) && P(s ?? ""));
      },
      F = async (s, u) => {
        ((O.current = s), (q.current = u), (h.current = !T));
        const g = s.getValue(),
          I = u.languages.getLanguages(),
          R = Oe(I.map((b) => b.id));
        ((y.current = R), w(R), m?.(R), o?.(s, u));
        let B = 0;
        const G = async () => {
          if (h.current) return;
          if (s.getValue() !== g) {
            h.current = !0;
            return;
          }
          const b = s.getAction("editor.action.formatDocument");
          if (!b?.isSupported() && B < 20) {
            ((B += 1),
              (v.current = window.setTimeout(() => {
                G();
              }, 50)));
            return;
          }
          ((h.current = !0), await b?.run(), P.cancel(), C?.(s.getValue()));
        };
        (s.onDidContentSizeChange(() => {
          G();
        }),
          (v.current = window.setTimeout(() => {
            G();
          }, 0)));
      };
    return (
      a.useImperativeHandle(
        W,
        () => ({
          getEditor: () => O.current,
          getMonaco: () => q.current,
          getLanguageOptions: () => y.current,
          undo: () => {
            (O.current?.focus(),
              O.current?.trigger("history-toolbar", "undo", null));
          },
          redo: () => {
            (O.current?.focus(),
              O.current?.trigger("history-toolbar", "redo", null));
          },
          focus: () => {
            O.current?.focus();
          },
          copy: async () => {
            const s = O.current?.getValue() ?? "";
            await navigator.clipboard.writeText(s);
          },
          format: async () => {
            (O.current?.focus(),
              await O.current
                ?.getAction("editor.action.formatDocument")
                ?.run());
          },
          cancelPendingSave: P.cancel,
        }),
        [P],
      ),
      l.jsxs("section", {
        ref: k,
        className:
          "monaco-editor-shell overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xl",
        children: [
          j && n
            ? l.jsx("div", {
                className: "border-b border-zinc-200 bg-zinc-50 p-2",
                children: n,
              })
            : null,
          l.jsx(Ft, {
            height: t,
            theme: e,
            defaultValue: E.current,
            options: d,
            onMount: F,
            onChange: D,
            ...L,
          }),
        ],
      })
    );
  },
);
ce.displayName = "MonacoEditor";
function Oe(e) {
  return [...new Set(e)].sort((t, r) => t.localeCompare(r));
}
ce.__docgenInfo = {
  description: "",
  methods: [
    {
      name: "getEditor",
      docblock: null,
      modifiers: [],
      params: [],
      returns: null,
    },
    {
      name: "getMonaco",
      docblock: null,
      modifiers: [],
      params: [],
      returns: null,
    },
    {
      name: "getLanguageOptions",
      docblock: null,
      modifiers: [],
      params: [],
      returns: null,
    },
    { name: "undo", docblock: null, modifiers: [], params: [], returns: null },
    { name: "redo", docblock: null, modifiers: [], params: [], returns: null },
    { name: "focus", docblock: null, modifiers: [], params: [], returns: null },
    {
      name: "copy",
      docblock: null,
      modifiers: ["async"],
      params: [],
      returns: null,
    },
    {
      name: "format",
      docblock: null,
      modifiers: ["async"],
      params: [],
      returns: null,
    },
  ],
  displayName: "MonacoEditor",
  props: {
    children: { required: !1, tsType: { name: "ReactNode" }, description: "" },
    onLanguageOptionsLoaded: {
      required: !1,
      tsType: {
        name: "signature",
        type: "function",
        raw: "(languageOptions: string[]) => void",
        signature: {
          arguments: [
            {
              type: {
                name: "Array",
                elements: [{ name: "string" }],
                raw: "string[]",
              },
              name: "languageOptions",
            },
          ],
          return: { name: "void" },
        },
      },
      description: "",
    },
    autoSave: {
      required: !1,
      tsType: { name: "boolean" },
      description:
        "Saves after the user pauses typing. Enabled by default when onSave is provided.",
      defaultValue: { value: "true", computed: !1 },
    },
    autoSaveDelay: {
      required: !1,
      tsType: { name: "number" },
      description: "",
      defaultValue: { value: "600", computed: !1 },
    },
    onSave: {
      required: !1,
      tsType: {
        name: "signature",
        type: "function",
        raw: "(value: string) => void",
        signature: {
          arguments: [{ type: { name: "string" }, name: "value" }],
          return: { name: "void" },
        },
      },
      description: "",
    },
    showToolbar: {
      required: !1,
      tsType: { name: "boolean" },
      description: "Controls the optional menu supplied as children.",
      defaultValue: { value: "true", computed: !1 },
    },
    formatOnLoad: {
      required: !1,
      tsType: { name: "boolean" },
      description:
        "Formats once when Monaco finishes measuring its initial content.",
      defaultValue: { value: "true", computed: !1 },
    },
    onFormatOnLoad: {
      required: !1,
      tsType: {
        name: "signature",
        type: "function",
        raw: "(value: string) => void",
        signature: {
          arguments: [{ type: { name: "string" }, name: "value" }],
          return: { name: "void" },
        },
      },
      description: "",
    },
    theme: {
      defaultValue: { value: '"vs-light"', computed: !1 },
      required: !1,
    },
    height: { defaultValue: { value: '"520px"', computed: !1 }, required: !1 },
  },
  composes: ["EditorProps"],
};
function V({ children: e, onClick: t, title: r }) {
  return l.jsx("button", {
    type: "button",
    title: r,
    "aria-label": r,
    onClick: t,
    className:
      "inline-flex h-9 w-9 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-200 hover:text-zinc-950 focus-visible:bg-zinc-200 focus-visible:text-zinc-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-300 active:bg-zinc-300",
    children: e,
  });
}
function H({ children: e }) {
  return l.jsx("div", {
    className:
      "flex items-center gap-1 border-r border-zinc-200 pr-2 last:border-r-0 last:pr-0",
    children: e,
  });
}
function Ee({
  editorRef: e,
  language: t,
  languages: r,
  title: n = "Editor menu",
  onSave: o,
  onReset: i,
  className: c,
}) {
  const f = a.useId(),
    [m, p] = a.useState(t),
    M = a.useMemo(() => (r?.length ? Oe(r) : [t]), [r]);
  a.useEffect(() => {
    const j = e.current?.getEditor()?.getModel()?.getLanguageId() ?? t;
    p(j);
  }, [e, t, M]);
  const S = (j) => {
    const T = e.current?.getEditor(),
      C = e.current?.getMonaco(),
      L = T?.getModel();
    !C || !L || (C.editor.setModelLanguage(L, j), p(j));
  };
  return l.jsxs("nav", {
    "aria-label": n,
    className:
      "flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200  px-2 py-1 shadow-inner {className}",
    children: [
      l.jsxs(H, {
        children: [
          l.jsx("label", {
            className: "sr-only",
            htmlFor: f,
            children: "Editor language",
          }),
          l.jsxs("select", {
            id: f,
            value: m,
            onChange: (j) => S(j.target.value),
            className:
              "h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm font-medium text-zinc-800 outline-none hover:border-zinc-400 hover:bg-zinc-50 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-200",
            title: "Editor language",
            children: [
              M.includes(m) ? null : l.jsx("option", { value: m, children: m }),
              M.map((j) => l.jsx("option", { value: j, children: j }, j)),
            ],
          }),
        ],
      }),
      l.jsxs(H, {
        children: [
          l.jsx(V, {
            title: "Undo",
            onClick: () => e.current?.undo(),
            children: l.jsx(Le, { className: "h-4 w-4" }),
          }),
          l.jsx(V, {
            title: "Redo",
            onClick: () => e.current?.redo(),
            children: l.jsx(Te, { className: "h-4 w-4" }),
          }),
        ],
      }),
      l.jsx(H, {
        children: l.jsx(V, {
          title: "Format document",
          onClick: () => {
            e.current?.format();
          },
          children: l.jsx(Pe, { className: "h-4 w-4" }),
        }),
      }),
      l.jsxs(H, {
        children: [
          l.jsx(V, {
            title: "Copy value",
            onClick: () => {
              e.current?.copy();
            },
            children: l.jsx(xe, { className: "h-4 w-4" }),
          }),
          o
            ? l.jsx(V, {
                title: "Save value",
                onClick: () => o(e.current?.getEditor()?.getValue() ?? ""),
                children: l.jsx(Ce, { className: "h-4 w-4" }),
              })
            : null,
        ],
      }),
      i
        ? l.jsx(H, {
            children: l.jsx(V, {
              title: "Reset value",
              onClick: i,
              children: l.jsx(Re, { className: "h-4 w-4" }),
            }),
          })
        : null,
    ],
  });
}
V.__docgenInfo = {
  description: "",
  methods: [],
  displayName: "ToolbarButton",
  props: {
    children: { required: !0, tsType: { name: "ReactNode" }, description: "" },
    onClick: {
      required: !0,
      tsType: {
        name: "signature",
        type: "function",
        raw: "() => void",
        signature: { arguments: [], return: { name: "void" } },
      },
      description: "",
    },
    title: { required: !0, tsType: { name: "string" }, description: "" },
  },
};
H.__docgenInfo = {
  description: "",
  methods: [],
  displayName: "ToolbarGroup",
  props: {
    children: { required: !0, tsType: { name: "ReactNode" }, description: "" },
  },
};
Ee.__docgenInfo = {
  description: "",
  methods: [],
  displayName: "EditorMenu",
  props: {
    editorRef: {
      required: !0,
      tsType: {
        name: "RefObject",
        elements: [
          {
            name: "union",
            raw: "MonacoEditorHandle | null",
            elements: [
              {
                name: "signature",
                type: "object",
                raw: `{
  getEditor: () => MonacoStandaloneEditor | null;
  getMonaco: () => Monaco | null;
  getLanguageOptions: () => string[];
  undo: () => void;
  redo: () => void;
  focus: () => void;
  copy: () => Promise<void>;
  format: () => Promise<void>;
  cancelPendingSave: () => void;
}`,
                signature: {
                  properties: [
                    {
                      key: "getEditor",
                      value: {
                        name: "signature",
                        type: "function",
                        raw: "() => MonacoStandaloneEditor | null",
                        signature: {
                          arguments: [],
                          return: {
                            name: "union",
                            raw: "MonacoStandaloneEditor | null",
                            elements: [
                              {
                                name: "Parameters[0]",
                                raw: "Parameters<OnMount>[0]",
                              },
                              { name: "null" },
                            ],
                          },
                        },
                        required: !0,
                      },
                    },
                    {
                      key: "getMonaco",
                      value: {
                        name: "signature",
                        type: "function",
                        raw: "() => Monaco | null",
                        signature: {
                          arguments: [],
                          return: {
                            name: "union",
                            raw: "Monaco | null",
                            elements: [{ name: "Monaco" }, { name: "null" }],
                          },
                        },
                        required: !0,
                      },
                    },
                    {
                      key: "getLanguageOptions",
                      value: {
                        name: "signature",
                        type: "function",
                        raw: "() => string[]",
                        signature: {
                          arguments: [],
                          return: {
                            name: "Array",
                            elements: [{ name: "string" }],
                            raw: "string[]",
                          },
                        },
                        required: !0,
                      },
                    },
                    {
                      key: "undo",
                      value: {
                        name: "signature",
                        type: "function",
                        raw: "() => void",
                        signature: { arguments: [], return: { name: "void" } },
                        required: !0,
                      },
                    },
                    {
                      key: "redo",
                      value: {
                        name: "signature",
                        type: "function",
                        raw: "() => void",
                        signature: { arguments: [], return: { name: "void" } },
                        required: !0,
                      },
                    },
                    {
                      key: "focus",
                      value: {
                        name: "signature",
                        type: "function",
                        raw: "() => void",
                        signature: { arguments: [], return: { name: "void" } },
                        required: !0,
                      },
                    },
                    {
                      key: "copy",
                      value: {
                        name: "signature",
                        type: "function",
                        raw: "() => Promise<void>",
                        signature: {
                          arguments: [],
                          return: {
                            name: "Promise",
                            elements: [{ name: "void" }],
                            raw: "Promise<void>",
                          },
                        },
                        required: !0,
                      },
                    },
                    {
                      key: "format",
                      value: {
                        name: "signature",
                        type: "function",
                        raw: "() => Promise<void>",
                        signature: {
                          arguments: [],
                          return: {
                            name: "Promise",
                            elements: [{ name: "void" }],
                            raw: "Promise<void>",
                          },
                        },
                        required: !0,
                      },
                    },
                    {
                      key: "cancelPendingSave",
                      value: {
                        name: "signature",
                        type: "function",
                        raw: "() => void",
                        signature: { arguments: [], return: { name: "void" } },
                        required: !0,
                      },
                    },
                  ],
                },
              },
              { name: "null" },
            ],
          },
        ],
        raw: "RefObject<MonacoEditorHandle | null>",
      },
      description: "",
    },
    language: { required: !0, tsType: { name: "string" }, description: "" },
    languages: {
      required: !1,
      tsType: {
        name: "Array",
        elements: [{ name: "string" }],
        raw: "string[]",
      },
      description: "",
    },
    title: {
      required: !1,
      tsType: { name: "string" },
      description: "",
      defaultValue: { value: '"Editor menu"', computed: !1 },
    },
    onSave: {
      required: !1,
      tsType: {
        name: "signature",
        type: "function",
        raw: "(value: string) => void",
        signature: {
          arguments: [{ type: { name: "string" }, name: "value" }],
          return: { name: "void" },
        },
      },
      description: "",
    },
    onReset: {
      required: !1,
      tsType: {
        name: "signature",
        type: "function",
        raw: "() => void",
        signature: { arguments: [], return: { name: "void" } },
      },
      description: "",
    },
    className: { required: !1, tsType: { name: "string" }, description: "" },
  },
};
function Ht({
  value: e,
  language: t,
  theme: r,
  height: n,
  autoSave: o,
  showToolbar: i,
  formatOnLoad: c,
}) {
  const f = a.useRef(null),
    [m, p] = a.useState(e);
  return (
    a.useEffect(() => p(e), [e]),
    l.jsx("div", {
      style: { width: 760 },
      children: l.jsx(ce, {
        ref: f,
        language: t,
        value: m,
        onChange: (M) => p(M ?? ""),
        onSave: p,
        autoSave: o,
        showToolbar: i,
        formatOnLoad: c,
        height: n,
        theme: r,
        children: l.jsx(Ee, {
          editorRef: f,
          language: t,
          languages: ["css", "html", "javascript"],
          onSave: o ? void 0 : p,
          onReset: () => p(e),
        }),
      }),
    })
  );
}
const Gt = {
    title: "CSS Generator/MonacoEditor",
    component: Ht,
    parameters: { layout: "centered" },
    argTypes: {
      value: { control: "text" },
      language: { control: "select", options: ["css", "html", "javascript"] },
      theme: { control: "select", options: ["vs-dark", "light"] },
      height: { control: "text" },
      autoSave: { control: "boolean" },
      showToolbar: { control: "boolean" },
      formatOnLoad: { control: "boolean" },
    },
    args: {
      value: `.card {
  display: grid;
  gap: 1rem;
}`,
      language: "css",
      theme: "vs-dark",
      height: "420px",
      autoSave: !0,
      showToolbar: !0,
      formatOnLoad: !0,
    },
  },
  ee = {};
ee.parameters = {
  ...ee.parameters,
  docs: {
    ...ee.parameters?.docs,
    source: { originalSource: "{}", ...ee.parameters?.docs?.source },
  },
};
const Kt = ["WithEditorMenu"];
export { ee as WithEditorMenu, Kt as __namedExportsOrder, Gt as default };
