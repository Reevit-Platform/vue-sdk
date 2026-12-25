import { ref as L, watch as Ce, getCurrentScope as sA, onScopeDispose as Ke, computed as v, readonly as fe, shallowReactive as VA, toValue as Se, watchEffect as Ot, defineComponent as re, openBlock as c, createElementBlock as C, createElementVNode as r, toDisplayString as M, unref as k, normalizeClass as Qe, createCommentVNode as x, inject as Xt, renderSlot as Le, createBlock as H, withCtx as ue, createVNode as De, Fragment as $, renderList as Me, createTextVNode as le, provide as Vt, useId as rA, onMounted as iA, onBeforeUnmount as Oe, nextTick as SA, normalizeStyle as Ee, mergeProps as eA, withModifiers as _A, Teleport as _t } from "vue";
import { createIntentScope as $t, createInitialState as en, ReevitAPIClient as $A, matchesPaymentConfirmation as lA, detectCountryFromCurrency as An, cacheIntentPromise as tn, cacheIntentResponse as nn, clearIntentCacheEntry as on, reevitReducer as an, currencyExponent as IA, detectNetwork as rn, cn as et, createReevitClient as sn, createThemeVariables as ln, formatAmount as cn } from "@reevit/core";
import { ReevitAPIClient as fs, cn as Cs, createReevitClient as Qs, detectCountryFromCurrency as vs, detectNetwork as Is, formatAmount as ps, formatPhone as Ds, validatePhone as Ms } from "@reevit/core";
const dn = /* @__PURE__ */ new Set(["failed", "canceled", "cancelled", "expired", "abandoned"]), At = (e) => !!e && dn.has(e.toLowerCase()), un = /* @__PURE__ */ new Set([401, 403, 404, 408, 409, 425, 429]);
function mn(e) {
  const A = e?.details?.httpStatus;
  return typeof A == "number" && A >= 400 && A < 500 && !un.has(A);
}
const gn = [
  2500,
  6e3,
  9500,
  13e3,
  17e3,
  22e3,
  26e3,
  34e3,
  38e3,
  47e3,
  51e3,
  61e3,
  65e3,
  74e3,
  78e3,
  88e3,
  92e3,
  102e3,
  106e3,
  115e3
], hn = 1e3;
function Bn(e, A) {
  return new Promise((n) => {
    if (A.aborted) return n(!1);
    const o = (l) => {
      clearTimeout(a), A.removeEventListener("abort", t), n(l);
    }, t = () => o(!1), a = setTimeout(() => o(!0), e);
    A.addEventListener("abort", t, { once: !0 });
  });
}
async function tt({
  check: e,
  signal: A,
  intervalMs: n = 4e3,
  timeoutMs: o = 12e4,
  maxBackoffMs: t = 16e3,
  immediate: a = !1,
  timetableMs: l,
  startedAt: u = Date.now()
}) {
  const m = Date.now() + o, E = () => {
    if (!l) return n;
    const w = Date.now() - u, g = l.find((h) => h >= w + hn);
    return g === void 0 ? 1 / 0 : g - w;
  };
  let d = 0, i = a ? 0 : E();
  for (; ; ) {
    const w = m - Date.now();
    if (w <= 0) return { kind: "timeout" };
    if (i > 0 && !await Bn(Math.min(i, w), A)) return { kind: "aborted" };
    if (A.aborted) return { kind: "aborted" };
    let g;
    try {
      g = await e();
    } catch {
      g = void 0;
    }
    if (A.aborted) return { kind: "aborted" };
    const h = g?.data?.status?.toLowerCase();
    if (g?.data && !g.error) {
      if (h === "succeeded") return { kind: "succeeded", data: g.data };
      if (At(h)) return { kind: "failed", status: h, data: g.data };
      d = 0, i = E();
    } else
      d += 1, i = Math.min(n * 2 ** d, t);
  }
}
const nt = "0.15.0", ot = "https://api.reevit.io", En = 12e4;
function wn(e, A) {
  return {
    code: A?.code || "payment_link_error",
    message: A?.message || "Payment link request failed",
    recoverable: !0,
    details: {
      httpStatus: e.status,
      ...A?.details || {}
    }
  };
}
async function fn(e, A, n, o, t, a, l) {
  const u = await fetch(
    `${t || ot}/v1/checkout/sessions/${encodeURIComponent(e)}/select`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Idempotency-Key": o,
        "X-Reevit-Client": "@reevit/vue",
        "X-Reevit-Client-Version": nt
      },
      body: JSON.stringify({
        method: A,
        provider: n,
        ...a ? { phone: a } : {},
        ...l ? { attempt: l } : {}
      })
    }
  ), m = await u.json().catch(() => ({}));
  return u.ok ? { data: m } : {
    error: {
      code: m?.code || "checkout_session_selection_error",
      message: m?.message || "Checkout session selection failed",
      recoverable: u.status >= 500,
      details: {
        httpStatus: u.status,
        ...m?.details || {}
      }
    }
  };
}
const Cn = 0x6c62272e07bb014262b821756295c58dn, Qn = 0x0000000001000000000000000000013bn, vn = (1n << 128n) - 1n;
function at(e) {
  const A = new TextEncoder().encode(e);
  let n = Cn;
  for (let o = 0; o < A.length; o++)
    n ^= BigInt(A[o]), n = n * Qn & vn;
  return n.toString(16).padStart(32, "0");
}
function In(e, A, n, o) {
  return `reevit_checkout_selection_${at(`${e}:${A}:${n}${o ? `:${o}` : ""}`)}`;
}
function pn(e, A) {
  return [e ? `p${at(e)}` : "", A ? `a${A}` : ""].filter(Boolean).join(":");
}
function Dn(e) {
  const A = e.toLowerCase();
  return A.includes("paystack") ? "paystack" : A.includes("hubtel") ? "hubtel" : A.includes("flutterwave") ? "flutterwave" : A.includes("stripe") ? "stripe" : A.includes("monnify") ? "monnify" : A.includes("mpesa") || A.includes("m-pesa") ? "mpesa" : "paystack";
}
function rt(e) {
  const A = e.toLowerCase().trim();
  return A === "card" ? "card" : A === "mobile_money" || A === "momo" || A === "mobilemoney" ? "mobile_money" : A === "bank" || A === "bank_transfer" || A === "transfer" ? "bank_transfer" : null;
}
function Mn(e) {
  if (e)
    return e.map((A) => {
      const n = rt(A.method);
      return n ? {
        method: n,
        // Anything the server does not call `direct` is the provider's own window.
        flow: A.flow === "direct" ? "direct" : "hosted",
        networks: (A.networks ?? []).map((o) => o.toLowerCase()),
        needs: A.needs ?? [],
        voucherNetworks: (A.voucher_networks ?? []).map((o) => o.toLowerCase())
      } : null;
    }).filter(Boolean);
}
function Gn(e) {
  if (!(!e || e.length === 0))
    return e.map((A) => {
      const n = A.methods.map((o) => rt(o)).filter(Boolean);
      return {
        provider: A.provider,
        name: A.name,
        methods: n,
        countries: A.countries,
        methodOptions: Mn(A.method_options)
      };
    }).filter((A) => A.methods.length > 0);
}
function Yn(e) {
  if (!e)
    return {};
  const A = e, n = { ...A }, o = (l) => typeof l == "string" ? l : void 0, t = (l) => typeof l == "boolean" ? l : void 0, a = (l, u) => {
    u !== void 0 && (n[l] = u);
  };
  return a("logoUrl", o(A.logoUrl ?? A.logo_url)), a("companyName", o(A.companyName ?? A.company_name)), a("primaryColor", o(A.primaryColor ?? A.primary_color)), a("primaryForegroundColor", o(A.primaryForegroundColor ?? A.primary_foreground_color)), a("backgroundColor", o(A.backgroundColor ?? A.background_color)), a("surfaceColor", o(A.surfaceColor ?? A.surface_color)), a("textColor", o(A.textColor ?? A.text_color)), a("mutedTextColor", o(A.mutedTextColor ?? A.muted_text_color)), a("borderRadius", o(A.borderRadius ?? A.border_radius)), a("fontFamily", o(A.fontFamily ?? A.font_family)), a("darkMode", t(A.darkMode ?? A.dark_mode)), a("pspSelectorBgColor", o(A.pspSelectorBgColor ?? A.psp_selector_bg_color)), a("pspSelectorTextColor", o(A.pspSelectorTextColor ?? A.psp_selector_text_color)), a("pspSelectorBorderColor", o(A.pspSelectorBorderColor ?? A.psp_selector_border_color)), a("pspSelectorUseBorder", t(A.pspSelectorUseBorder ?? A.psp_selector_use_border)), a("selectedBackgroundColor", o(A.selectedBackgroundColor ?? A.selected_background_color)), a("selectedTextColor", o(A.selectedTextColor ?? A.selected_text_color)), a("selectedDescriptionColor", o(A.selectedDescriptionColor ?? A.selected_description_color)), a("selectedBorderColor", o(A.selectedBorderColor ?? A.selected_border_color)), n;
}
function yn(e, A) {
  return {
    id: e.id,
    clientSecret: e.client_secret,
    pspPublicKey: e.psp_public_key,
    pspCredentials: e.psp_credentials,
    amount: e.amount,
    currency: e.currency,
    status: e.status,
    recommendedPsp: Dn(e.provider),
    availableMethods: A.paymentMethods || ["card", "mobile_money"],
    providerRefId: e.provider_ref_id,
    reference: e.reference || e.provider_ref_id || A.reference || e.id,
    orgId: e.org_id,
    connectionId: e.connection_id,
    provider: e.provider,
    feeAmount: e.fee_amount,
    feeCurrency: e.fee_currency,
    netAmount: e.net_amount,
    metadata: A.metadata,
    availableProviders: Gn(e.available_psps),
    branding: Yn(e.branding)
  };
}
function us(e) {
  const { completeDirectPayment: A, ...n } = st(e);
  return {
    ...n,
    /** @deprecated Use processPayment. Client results still require confirmation. */
    completePayment(o) {
      const t = n.paymentIntent.value;
      if (!(!t || o.status !== "success" || !lA(t, { ...o, id: o.paymentId })))
        return n.processPayment({ ...o });
    }
  };
}
function st(e) {
  const A = $t(), n = /* @__PURE__ */ new Set(), o = /* @__PURE__ */ new Set();
  let t = !1;
  const { config: a, onSuccess: l, onError: u, onClose: m, onStateChange: E, apiBaseUrl: d } = e, i = L(en()), w = L(0), g = L(!1), h = L(null);
  if (a.initialPaymentIntent) {
    const p = a.initialPaymentIntent;
    i.value = {
      ...i.value,
      status: "ready",
      paymentIntent: p,
      selectedMethod: p.availableMethods?.length === 1 ? p.availableMethods[0] : null
    }, g.value = !0, h.value = `initial:${p.id}`;
  }
  const f = new $A({
    publicKey: a.publicKey,
    baseUrl: d
  }), Q = (p) => {
    i.value = an(i.value, p);
  };
  Ce(
    () => i.value.status,
    (p) => {
      E?.(p);
    }
  );
  const z = async (p, B) => {
    if (a.initialPaymentIntent)
      return a.initialPaymentIntent;
    let Y = 0, q = null;
    try {
      const Ae = An(a.currency || "GHS"), te = a.paymentMethods && a.paymentMethods.length === 1 ? a.paymentMethods[0] : void 0, Z = p ?? te, se = B?.phone || void 0, ae = B?.attempt || 0, ve = pn(se, ae), ie = [
        Z,
        B?.preferredProvider,
        ...B?.allowedProviders ? [...B.allowedProviders].sort() : [],
        ve
      ].filter(Boolean).join(":"), Ie = B?.preferredProvider || B?.allowedProviders?.[0], je = a.sessionSecret && Z && Ie ? In(a.sessionSecret, Z, Ie, ve) : void 0, Te = ie ? {
        ...a,
        phone: se ?? a.phone,
        idempotencyKey: a.idempotencyKey ? `${a.idempotencyKey}:${ie}` : je,
        // Only the intent cache key reads this (a retry must not reuse the failed intent);
        // createPaymentIntent never sends customFields.
        ...ae ? { customFields: { ...a.customFields, reevit_attempt: ae } } : {}
      } : a, He = A.resolve({
        config: Te,
        method: Z,
        preferredProvider: B?.preferredProvider,
        allowedProviders: B?.allowedProviders,
        publicKey: a.publicKey
      }), { idempotencyKey: me, reference: pe, cacheEntry: Ge } = He;
      if (q = me, h.value === me && i.value.status !== "loading" && i.value.paymentIntent)
        return i.value.paymentIntent;
      N?.abort(), I.value = "idle", h.value = me, g.value = !0, Y = ++w.value, i.value.status !== "loading" && Q({ type: "INIT_START" });
      const Xe = async () => {
        if (a.sessionSecret) {
          const _ = Z && Ie ? await fn(
            a.sessionSecret,
            Z,
            Ie,
            me,
            d,
            se,
            ae
          ) : await f.getCheckoutSession(a.sessionSecret);
          if (_.error)
            throw _.error;
          if (!_.data)
            throw {
              code: "INIT_FAILED",
              message: "No checkout session data received from API",
              recoverable: !0
            };
          return _.data.payment_intent;
        }
        if (a.paymentLinkCode) {
          const _ = await fetch(
            `${d || ot}/v1/pay/${a.paymentLinkCode}/pay`,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Idempotency-Key": me
              },
              body: JSON.stringify({
                amount: a.amount,
                email: a.email || "",
                name: a.customerName || "",
                phone: se ?? a.phone ?? "",
                method: Z,
                country: Ae,
                provider: B?.preferredProvider || B?.allowedProviders?.[0],
                custom_fields: a.customFields
              })
            }
          ), Je = await _.json().catch(() => ({}));
          if (!_.ok)
            throw wn(_, Je);
          return Je;
        }
        const ge = await f.createPaymentIntent(
          { ...Te, reference: pe, idempotencyKey: me },
          Z,
          Ae,
          {
            preferredProviders: B?.preferredProvider ? [B.preferredProvider] : void 0,
            allowedProviders: B?.allowedProviders
          }
        );
        if (ge.error)
          throw ge.error;
        if (!ge.data)
          throw {
            code: "INIT_FAILED",
            message: "No data received from API",
            recoverable: !0
          };
        return ge.data;
      };
      let be;
      if (Ge?.response)
        be = Ge.response;
      else {
        let ge = Ge?.promise;
        ge || (ge = Xe(), tn(me, ge)), be = await ge, nn(me, be);
      }
      if (Y !== w.value)
        return;
      const ne = yn(be, { ...a, reference: pe, idempotencyKey: me });
      return Q({ type: "INIT_SUCCESS", payload: ne }), ne;
    } catch (Ae) {
      if (q && on(q), Y !== w.value)
        return;
      const te = typeof Ae == "object" && Ae !== null && "code" in Ae && "message" in Ae ? Ae : {
        code: "INIT_FAILED",
        message: Ae instanceof Error ? Ae.message : "Failed to initialize checkout",
        recoverable: !0,
        originalError: Ae
      };
      Q({ type: "INIT_ERROR", payload: te }), u?.(te), g.value = !1;
    }
  }, F = (p) => {
    Q({ type: "SELECT_METHOD", payload: p });
  };
  let N = null;
  const I = L("idle");
  sA() && Ke(() => {
    t = !0, ++w.value, N?.abort();
  });
  const b = (p) => {
    if (!(t || n.has(p.paymentId) || o.has(p.paymentId) || i.value.status === "closed")) {
      o.add(p.paymentId), N?.abort(), I.value = "idle", A.finish(), Q({ type: "PROCESS_SUCCESS", payload: p });
      try {
        l?.(p);
      } catch (B) {
        console.error("[Reevit] onSuccess threw", B);
      }
    }
  }, W = async (p) => {
    const B = i.value.paymentIntent, Y = i.value.selectedMethod;
    if (t || !B || !Y || n.has(B.id) || o.has(B.id) || i.value.status === "loading" || i.value.status === "closed" || I.value !== "idle")
      return;
    I.value = "confirming", Q({ type: "PROCESS_START" }), N?.abort();
    const q = new AbortController();
    N = q;
    const Ae = (te) => {
      I.value = "idle", Q({ type: "PROCESS_ERROR", payload: te }), u?.(te);
    };
    try {
      const te = async () => {
        try {
          const ie = await (B.clientSecret ? f.confirmPaymentIntent(B.id, B.clientSecret) : f.confirmPayment(B.id));
          return ie.data && (typeof ie.data.status != "string" || !lA(B, ie.data)) ? { data: void 0, error: void 0 } : ie;
        } catch {
          return { error: { code: "network_error", message: "Could not reach Reevit.", recoverable: !0 } };
        }
      }, Z = Date.now(), se = await te();
      if (q.signal.aborted) return;
      if (se.error && mn(se.error)) {
        Ae(se.error);
        return;
      }
      let ae = se.data;
      if (se.error || ae?.status !== "succeeded" && !At(ae?.status)) {
        E?.("confirming");
        const ie = await tt({
          check: te,
          signal: q.signal,
          timetableMs: gn,
          startedAt: Z,
          timeoutMs: En
        });
        if (q.signal.aborted || ie.kind === "aborted") return;
        if (ie.kind === "timeout") {
          I.value = "unconfirmed", E?.("pending");
          return;
        }
        ae = ie.data;
      }
      if (ae?.status !== "succeeded") {
        Ae({
          code: "PAYMENT_FAILED",
          message: "The payment was not completed. Please try again.",
          recoverable: !0
        });
        return;
      }
      const ve = {
        paymentId: B.id,
        reference: p.reference || B.reference || B.metadata?.reference || "",
        amount: B.amount,
        currency: B.currency,
        paymentMethod: Y,
        psp: B.recommendedPsp,
        pspReference: ae.provider_ref_id || p.pspReference || "",
        status: "success",
        metadata: { ...p, backend_status: ae?.status }
      };
      b(ve);
    } catch (te) {
      Ae({
        code: "PAYMENT_FAILED",
        message: te instanceof Error ? te.message : "Payment failed",
        recoverable: !0,
        originalError: te
      });
    }
  }, P = async (p) => {
    await W(p);
  }, T = (p) => {
    t || n.has(i.value.paymentIntent?.id ?? "") || I.value !== "idle" || i.value.status === "closed" || i.value.status === "success" || (Q({ type: "PROCESS_ERROR", payload: p }), u?.(p));
  }, V = async (p) => {
    if (t || i.value.status === "closed") return;
    const B = i.value.paymentIntent?.id, Y = B && !n.has(B) && !o.has(B) && i.value.status !== "success" && I.value === "idle";
    B && n.add(B), w.value += 1, N?.abort(), A.finish(), I.value = "idle", g.value = !1, h.value = null, Q({ type: p });
    const q = Y ? f.cancelPaymentIntent(B).catch(() => {
    }) : void 0;
    p === "CLOSE" && m?.(), await q;
  }, ee = () => V("RESET"), we = () => V("CLOSE"), Be = v(() => i.value.status), R = v(() => i.value.paymentIntent), U = v(() => i.value.selectedMethod), K = v(() => i.value.error), j = v(() => i.value.result), oe = v(
    () => i.value.status === "loading" || i.value.status === "processing"
  ), J = v(
    () => i.value.status === "ready" || i.value.status === "method_selected" || i.value.status === "processing"
  ), G = v(() => i.value.status === "success"), S = v(() => i.value.error?.recoverable ?? !1);
  return {
    // State (readonly refs)
    status: fe(Be),
    paymentIntent: fe(R),
    selectedMethod: fe(U),
    error: fe(K),
    result: fe(j),
    confirmation: fe(I),
    // Actions
    initialize: z,
    selectMethod: F,
    processPayment: W,
    completeDirectPayment: b,
    handlePspSuccess: P,
    handlePspError: T,
    reset: ee,
    close: we,
    // Computed
    isLoading: fe(oe),
    isReady: fe(J),
    isComplete: fe(G),
    canRetry: fe(S)
  };
}
const TA = /* @__PURE__ */ new Set(["failed", "canceled", "cancelled", "expired", "abandoned"]), bn = 12e4, ZA = 3e4, oA = 1e3, it = 15e3, lt = 2e3, kn = 5 * 6e4, xA = 800, Nn = "Your provider didn’t respond. Retrying with another…", Rn = "Your provider didn’t respond — we retried with another and it went through.", Pe = {
  checking: "Checking with your provider…",
  notYet: "We haven’t received your approval yet.",
  newPrompt: "New prompt sent.",
  offline: "Trouble reaching Reevit. Still trying…",
  unreachable: "Couldn’t reach Reevit. Try again."
}, FA = () => ({
  phase: "idle",
  attempt: null,
  input: null,
  expiresAt: null,
  startedAt: null,
  canResendAt: null,
  failure: null,
  notice: null,
  formNotice: null,
  checking: !1,
  resending: !1,
  resendClosed: !1,
  codeError: null,
  codeKind: null
});
function PA(e, A) {
  const n = e?.category, o = e?.code || A, t = e?.retryable ?? !0;
  return n === "insufficient_funds" ? { kind: "insufficient", title: "Insufficient funds", message: "Top up your wallet, then try again.", retryable: t, code: o } : n === "timeout" || A === "expired" ? { kind: "timeout", title: "No response in time", message: "The approval prompt expired.", retryable: !0, code: o } : n === "provider_fault" ? {
    kind: "provider",
    title: "Couldn’t reach your provider",
    message: "Try again, or use another method.",
    retryable: !0,
    code: o
  } : o === "code_locked" ? { kind: "locked", title: "Too many wrong codes", message: "Start again to get a new code.", retryable: !0, code: o } : n === "declined" || n === "not_approved" || A === "canceled" || A === "cancelled" ? {
    kind: "declined",
    title: "Payment declined",
    message: "The request wasn’t approved on your phone.",
    retryable: t,
    code: o
  } : {
    kind: "other",
    title: n === "invalid" ? "Check your details" : "Payment failed",
    message: e?.message || "Something went wrong. Please try again.",
    retryable: t,
    code: o
  };
}
function AA(e) {
  if (!e) return null;
  const A = Date.parse(e);
  return Number.isNaN(A) ? null : A;
}
function We(e) {
  const A = e && e > 0 ? e : lt;
  return Math.min(Math.max(A, oA), it);
}
function Sn() {
  const e = new Uint8Array(9);
  if (typeof crypto < "u" && typeof crypto.getRandomValues == "function") crypto.getRandomValues(e);
  else for (let A = 0; A < e.length; A++) e[A] = Math.floor(Math.random() * 256);
  return "a" + Array.from(e, (A) => A.toString(16).padStart(2, "0")).join("");
}
function Tn(e) {
  const A = VA(FA()), n = () => (e.now ?? Date.now)();
  let o = !0, t = new AbortController(), a = null, l = null, u = null, m = 0, E = 0, d = null, i = !1, w = !1, g = !1, h = !1, f = null;
  const Q = (G) => {
    o && Object.assign(A, G);
  }, z = () => {
    a && clearTimeout(a), a = null;
  }, F = () => {
    l && clearTimeout(l), l = null;
  }, N = () => {
    z(), F();
  }, I = (G, S = {}) => {
    Q({ phase: "failed", failure: G, checking: !1, resending: !1, ...S }), e.onFailure?.(G);
  }, b = (G) => {
    z();
    const S = d;
    !S || S.over || !o || typeof document < "u" && document.visibilityState === "hidden" || (a = setTimeout(() => {
      T();
    }, G));
  }, W = () => {
    F();
    const { expiresAt: G, phase: S } = A;
    if (!G || S !== "waiting" && S !== "code") return;
    const p = Math.max(0, G - n()) + 1e3;
    l = setTimeout(() => {
      l = null, (async () => {
        if (await T(!0), !o || A.phase !== "waiting" && A.phase !== "code") return;
        const B = A.attempt;
        I(PA({ code: "timeout", category: "timeout", retryable: !0, message: "" }, "pending")), b(We(B?.poll_after_ms));
      })();
    }, p);
  }, P = (G, S = {}) => {
    const p = A, B = d;
    if (B && G.id !== B.id) return;
    const Y = n();
    if (G.status === "succeeded") {
      B && (B.over = !0), N(), Q({ phase: "succeeded", attempt: G, checking: !1, resending: !1, failure: null, notice: null }), i || (i = !0, e.onSuccess(G, A.input));
      return;
    }
    if (TA.has(G.status)) {
      if (B && (B.over = !0), N(), p.phase === "idle" || p.phase === "failed" && !S.resume) {
        Q({ attempt: G, checking: !1 });
        return;
      }
      I(PA(G.failure, G.status), { attempt: G, notice: null, formNotice: null });
      return;
    }
    const q = G.next_action, Ae = q?.type === "otp" || q?.type === "voucher", te = S.fresh ? Y : p.startedAt ?? Y, Z = AA(q?.expires_at) ?? (S.fresh || !p.expiresAt ? te + bn : p.expiresAt), se = AA(q?.can_resend_at) ?? (S.fresh || !p.canResendAt ? te + ZA : p.canResendAt), ae = { attempt: G, startedAt: te, expiresAt: Z, canResendAt: se, checking: !1 };
    if (!(p.phase === "starting" || p.phase === "waiting" || p.phase === "code" || p.phase === "submitting" || S.resume)) {
      Q(ae);
      return;
    }
    if (Ae) {
      const ie = q?.type === "voucher" ? "voucher" : "otp";
      Q({
        ...ae,
        phase: "code",
        codeKind: ie,
        failure: null,
        codeError: p.phase === "submitting" && p.codeKind === ie ? p.codeError : null
      });
    } else
      Q({ ...ae, phase: "waiting", failure: null, codeKind: null, codeError: null });
    W();
  }, T = (G = !1) => {
    const S = d;
    if (!S || S.over || !o) return Promise.resolve();
    if (u) return u;
    if (G && n() - m < xA)
      return b(xA), Promise.resolve();
    const p = (Y) => {
      if (Y.code === "aborted") return;
      if (Y.status === 404 || Y.status === 401) {
        S.over = !0, I({
          kind: "other",
          title: "Payment not found",
          message: "We lost track of this payment. Start again.",
          retryable: !0,
          code: Y.code
        });
        return;
      }
      E += 1, E >= 3 && !A.notice && Q({ notice: Pe.offline });
      const q = Y.retryAfterMs ?? Math.min(lt * 2 ** (E - 1), it);
      b(Math.max(q, oA));
    }, B = (async () => {
      m = n();
      const Y = await e.api.status(S.id, S.secret, { signal: t.signal });
      if (!(!o || d !== S)) {
        if (Y.error) {
          p(Y.error);
          return;
        }
        if (E = 0, A.notice === Pe.offline && Q({ notice: null }), P(Y.data), A.expiresAt && n() > A.expiresAt + kn && A.phase !== "waiting" && A.phase !== "code") {
          S.over = !0;
          return;
        }
        S.over || b(We(Y.data.poll_after_ms));
      }
    })().finally(() => {
      u = null;
    });
    return u = B, B;
  }, V = () => {
    if (document.visibilityState === "hidden") {
      z();
      return;
    }
    d && !d.over && T(!0);
  };
  typeof document < "u" && document.addEventListener("visibilitychange", V);
  const ee = () => {
    o = !1, t.abort(), N(), typeof document < "u" && document.removeEventListener("visibilitychange", V);
  };
  sA() && Ke(ee);
  const we = (G, S) => {
    const p = G.client_secret || (d?.id === G.id ? d.secret : S) || "", B = G.status === "succeeded" || TA.has(G.status);
    return !p && !B ? !1 : (d = { id: G.id, secret: p, over: B }, E = 0, !0);
  }, Be = async (G) => {
    const S = Se(e.sessionSecret), p = Se(e.provider);
    if (w || !S) return;
    w = !0;
    const B = A.phase, Y = `${G.phone}|${G.network ?? ""}`, q = f?.key === Y ? f.token : Sn();
    f = { key: Y, token: q }, Q({ phase: B === "failed" ? "failed" : "starting", input: G, formNotice: null, notice: null, checking: !1 });
    try {
      const Ae = await e.api.charge(
        S,
        { method: "mobile_money", provider: p, phone: G.phone, network: G.network, attempt_token: q },
        { signal: t.signal }
      );
      if (!o) return;
      if (Ae.error) {
        const Z = Ae.error;
        if (Z.code === "aborted") return;
        Z.unknownOutcome || (f = null);
        const se = (ae) => Q(B === "failed" ? { phase: "failed", notice: ae } : { phase: "idle", formNotice: ae });
        if (Z.code === "attempt_pending") {
          se(Z.message), Z.canResendAt && Q({ canResendAt: AA(Z.canResendAt) }), d && !d.over && b(oA);
          return;
        }
        if (Z.code === "charge_limit_reached") {
          I({
            kind: "exhausted",
            title: "No more attempts",
            message: "You’ve used every attempt for this payment.",
            retryable: !1,
            code: Z.code
          });
          return;
        }
        if (Z.code === "no_providers_available" || Z.code === "provider_error") {
          I({
            kind: "provider",
            title: "Couldn’t reach your provider",
            message: "Try again, or use another method.",
            retryable: !0,
            code: Z.code
          });
          return;
        }
        if (Z.status === 404 || Z.status === 401 || Z.status === 410 || Z.code === "checkout_session_closed") {
          I({
            kind: "other",
            title: Z.status === 410 ? "Checkout expired" : "Checkout unavailable",
            message: Z.status === 410 ? "This checkout has expired. Start again." : Z.message,
            retryable: !1,
            code: Z.code
          });
          return;
        }
        se(Z.unknownOutcome ? "We couldn’t confirm the prompt was sent. Check your connection and try again." : Z.message);
        return;
      }
      f = null;
      const te = Ae.data;
      if (te.next_action?.type === "redirect") {
        I({
          kind: "other",
          title: "Use another method",
          message: "This method can’t be paid here. Choose another.",
          retryable: !1,
          code: "redirect_not_supported"
        });
        return;
      }
      if (!we(te)) {
        I({
          kind: "other",
          title: "Payment failed",
          message: "Something went wrong. Please try again.",
          retryable: !0,
          code: "missing_secret"
        });
        return;
      }
      i = !1, N(), Q({ resendClosed: !1, notice: null, formNotice: null }), P(te, { resume: !0, fresh: !0 }), d?.over || b(We(te.poll_after_ms));
    } finally {
      w = !1;
    }
  };
  return { state: A, start: Be, check: async () => {
    A.checking || A.phase !== "waiting" && A.phase !== "code" || (Q({ checking: !0, notice: Pe.checking }), await T(!0), o && (A.phase === "waiting" ? Q({ checking: !1, notice: E > 0 ? Pe.unreachable : Pe.notYet }) : Q({ checking: !1 })));
  }, resend: async () => {
    const G = d;
    if (!(!G || g || A.resendClosed) && !(A.phase !== "waiting" && A.phase !== "failed" && A.phase !== "code")) {
      g = !0, Q({ resending: !0, notice: null });
      try {
        const S = await e.api.resend(G.id, G.secret, { signal: t.signal });
        if (!o) return;
        if (S.error) {
          const Y = S.error;
          if (Y.code === "aborted") return;
          if (Y.code === "attempt_pending") {
            Q({ resending: !1, notice: Y.message, canResendAt: AA(Y.canResendAt) ?? A.canResendAt }), G.over || b(oA);
            return;
          }
          if (Y.code === "resend_cooldown") {
            Q({ resending: !1, notice: Y.message, canResendAt: n() + (Y.retryAfterMs ?? ZA) });
            return;
          }
          if (Y.code === "resend_limit_reached" || Y.code === "resend_not_supported") {
            Q({ resending: !1, resendClosed: !0, notice: Y.message });
            return;
          }
          if (Y.code === "charge_limit_reached") {
            Q({ resending: !1 }), I({
              kind: "exhausted",
              title: "No more attempts",
              message: "You’ve used every attempt for this payment.",
              retryable: !1,
              code: Y.code
            });
            return;
          }
          if (Y.status === 404) {
            G.over = !0, I({
              kind: "other",
              title: "Payment not found",
              message: "We lost track of this payment. Start again.",
              retryable: !0,
              code: Y.code
            });
            return;
          }
          Q({
            resending: !1,
            notice: Y.unknownOutcome ? "Couldn’t send a new prompt. Check your connection and try again." : Y.message
          });
          return;
        }
        const p = S.data;
        if (p.id !== G.id && !we(p)) {
          Q({ resending: !1, notice: "Couldn’t send a new prompt. Try again." });
          return;
        }
        N(), Q({ resending: !1, notice: Pe.newPrompt, formNotice: null, failure: null }), P(p, { resume: !0, fresh: !0 }), d?.over || b(We(p.poll_after_ms));
      } finally {
        g = !1;
      }
    }
  }, submitCode: async (G) => {
    const S = d, p = A.codeKind;
    if (!(!S || !p || h || A.phase !== "code")) {
      h = !0, Q({ phase: "submitting", codeError: null });
      try {
        const B = await e.api.action(S.id, S.secret, { type: p, code: G }, { signal: t.signal });
        if (!o) return;
        if (B.error) {
          const Y = B.error;
          if (Y.code === "aborted") return;
          if (Y.code === "invalid_code") {
            const q = Y.attemptsLeft;
            Q({
              phase: "code",
              codeError: typeof q == "number" && q > 0 && q <= 2 ? `That code wasn’t accepted. ${q} ${q === 1 ? "try" : "tries"} left.` : "That code wasn’t accepted."
            });
            return;
          }
          if (Y.code === "attempt_locked") {
            S.over = !0, I({
              kind: "locked",
              title: "Too many wrong codes",
              message: "Start again to get a new code.",
              retryable: !0,
              code: Y.code
            });
            return;
          }
          if (Y.code === "action_not_allowed") {
            Q({ phase: "waiting", codeKind: null }), await T(!0);
            return;
          }
          if (Y.status === 404) {
            S.over = !0, I({
              kind: "other",
              title: "Payment not found",
              message: "We lost track of this payment. Start again.",
              retryable: !0,
              code: Y.code
            });
            return;
          }
          Q({ phase: "code", codeError: Y.unknownOutcome ? "Couldn’t reach Reevit. Try again." : Y.message });
          return;
        }
        P(B.data), S.over || b(We(B.data.poll_after_ms));
      } finally {
        h = !1;
      }
    }
  }, useAnotherNumber: () => {
    Q({ phase: "idle", failure: null, notice: null, formNotice: null, checking: !1, codeError: null, codeKind: null }), F();
  }, retry: async () => {
    const G = A.input;
    G && await Be(G);
  }, reset: () => {
    t.abort(), t = new AbortController(), N(), d = null, u = null, f = null, i = !1, w = !1, g = !1, h = !1, E = 0, Q(FA());
  }, dispose: ee };
}
const hA = /* @__PURE__ */ new Set(["failed", "canceled", "cancelled", "expired", "abandoned"]), Zn = 30 * 6e4, ct = 2e3, dt = 15e3, ut = 5e3, xn = 700, tA = {
  offline: "Couldn’t reach Reevit. Try again.",
  still: "Your earlier details are still active. Try again in a moment."
}, zA = () => ({
  phase: "idle",
  attempt: null,
  details: null,
  expiresAt: null,
  startedAt: null,
  failure: null,
  notice: null,
  retryAt: null,
  checks: 0,
  busy: !1
});
function UA(e) {
  if (!e) return null;
  const A = Date.parse(e);
  return Number.isNaN(A) ? null : A;
}
function LA(e) {
  const A = e && e > 0 ? e : ut;
  return Math.min(Math.max(A, ct), dt);
}
function Fn() {
  const e = new Uint8Array(9);
  if (typeof crypto < "u" && typeof crypto.getRandomValues == "function") crypto.getRandomValues(e);
  else for (let A = 0; A < e.length; A++) e[A] = Math.floor(Math.random() * 256);
  return "b" + Array.from(e, (A) => A.toString(16).padStart(2, "0")).join("");
}
function Pn(e) {
  const A = e.failure, n = A?.code || e.status;
  return A?.category === "provider_fault" ? { title: "Couldn’t get account details", message: "Try again, or use another method.", retryable: !0, code: n } : {
    title: "Couldn’t get account details",
    message: A?.category === "invalid" && A.message ? A.message : "Something went wrong. Please try again.",
    retryable: A?.retryable ?? !0,
    code: n
  };
}
function zn(e) {
  const A = VA(zA()), n = () => (e.now ?? Date.now)();
  let o = !0, t = new AbortController(), a = null, l = null, u = null, m = null, E = !1, d = !1, i = !1, w = null, g = 0;
  const h = (R) => {
    o && Object.assign(A, R);
  }, f = () => {
    a && clearTimeout(a), l && clearTimeout(l), a = null, l = null;
  }, Q = (R) => {
    f(), h({ phase: "failed", failure: R, busy: !1 }), e.onFailure?.(R);
  };
  let z = async () => null;
  const F = (R) => {
    a && clearTimeout(a), a = null;
    const U = m;
    !U || U.over || !o || typeof document < "u" && document.visibilityState === "hidden" || (a = setTimeout(() => {
      z(!1);
    }, R));
  }, N = () => {
    l && clearTimeout(l), l = null;
    const { expiresAt: R, phase: U } = A;
    if (!R || U !== "details" && U !== "notSeen" && U !== "confirming") return;
    const K = Math.max(0, R - n()) + 1e3;
    l = setTimeout(() => {
      l = null, (async () => {
        await z(!0);
        const j = A;
        !o || j.phase !== "details" && j.phase !== "notSeen" && j.phase !== "confirming" || (a && clearTimeout(a), a = null, h({ phase: "expired", notice: null, busy: !1 }));
      })();
    }, K);
  }, I = (R, U = {}) => {
    const K = m;
    if (K && R.id !== K.id) return !1;
    if (R.status === "succeeded")
      return K && (K.over = !0), f(), h({ phase: "succeeded", attempt: R, busy: !1, failure: null, notice: null }), E || (E = !0, e.onSuccess(R, A.details)), !0;
    if (hA.has(R.status))
      return K && (K.over = !0), f(), R.status === "expired" || R.failure?.code === "expired" ? h({ phase: "expired", attempt: R, busy: !1, notice: null }) : Q(Pn(R)), !0;
    const j = A, oe = R.next_action?.type === "bank_transfer" ? R.next_action.bank : void 0, J = n(), G = U.fresh ? J : j.startedAt ?? J, S = UA(oe?.expires_at ?? R.next_action?.expires_at) ?? (U.fresh || !j.expiresAt ? G + Zn : j.expiresAt);
    return h({ attempt: R, details: oe ?? j.details, startedAt: G, expiresAt: S }), !1;
  };
  z = (R = !1) => {
    const U = m;
    if (!U || U.over || !o || u && !R) return Promise.resolve(null);
    const K = (async () => {
      const j = await e.api.status(U.id, U.secret, { signal: t.signal, check: R });
      if (!o || m !== U) return null;
      if (j.error) {
        if (j.error.code === "aborted") return null;
        if (j.error.status === 404 || j.error.status === 401)
          return U.over = !0, Q({ title: "Payment not found", message: "We lost track of this payment. Start again.", retryable: !0, code: j.error.code }), null;
        g += 1;
        const J = j.error.retryAfterMs ?? Math.min(ut * 2 ** (g - 1), dt);
        throw F(Math.max(J, ct)), j.error;
      }
      return g = 0, I(j.data) || F(LA(j.data.poll_after_ms)), j.data;
    })();
    return u = K.then(
      () => {
      },
      () => {
      }
    ), u.finally(() => {
      u = null;
    }), K.catch(() => null);
  };
  const b = () => {
    if (document.visibilityState === "hidden") {
      a && clearTimeout(a), a = null;
      return;
    }
    const R = A.phase;
    m && !m.over && (R === "details" || R === "notSeen") && z(!1);
  };
  typeof document < "u" && document.addEventListener("visibilitychange", b);
  const W = () => {
    o = !1, t.abort(), f(), typeof document < "u" && document.removeEventListener("visibilitychange", b);
  };
  sA() && Ke(W);
  const P = async () => {
    const R = Se(e.sessionSecret), U = Se(e.provider);
    if (d || !R) return;
    d = !0;
    const K = A.phase, j = w ?? Fn();
    w = j, h({ phase: K === "expired" || K === "failed" ? K : "starting", notice: null, busy: !0 });
    try {
      const oe = await e.api.charge(R, { method: "bank_transfer", provider: U, attempt_token: j }, { signal: t.signal });
      if (!o) return;
      if (oe.error) {
        const B = oe.error;
        if (B.code === "aborted") return;
        B.unknownOutcome || (w = null);
        const Y = (q) => h({ phase: K === "idle" || K === "starting" ? "idle" : K, busy: !1, ...q });
        if (B.code === "attempt_pending") {
          const q = UA(B.canResendAt);
          K === "idle" || K === "starting" ? Q({ title: "Finish your earlier transfer", message: B.message || tA.still, retryable: !0, code: B.code }) : Y({ notice: B.message || tA.still, retryAt: q });
          return;
        }
        if (B.code === "charge_limit_reached") {
          Q({ title: "No more attempts", message: "You’ve used every attempt for this payment.", retryable: !1, code: B.code });
          return;
        }
        if (B.code === "no_providers_available" || B.code === "provider_error") {
          Q({ title: "Couldn’t get account details", message: "Try again, or use another method.", retryable: !0, code: B.code });
          return;
        }
        if (B.status === 404 || B.status === 401 || B.status === 410 || B.code === "checkout_session_closed") {
          Q({
            title: B.status === 410 ? "Checkout expired" : "Checkout unavailable",
            message: B.status === 410 ? "This checkout has expired. Start again." : B.message,
            retryable: !1,
            code: B.code
          });
          return;
        }
        K === "idle" || K === "starting" ? Q({
          title: "Couldn’t get account details",
          message: B.unknownOutcome ? "We couldn’t confirm the details were issued. Check your connection and try again." : B.message,
          retryable: !0,
          code: B.code
        }) : Y({ notice: B.unknownOutcome ? tA.offline : B.message });
        return;
      }
      w = null;
      const J = oe.data;
      if (J.next_action?.type === "redirect") {
        Q({ title: "Use another method", message: "This method can’t be paid here. Choose another.", retryable: !1, code: "redirect_not_supported" });
        return;
      }
      const G = J.client_secret, S = J.status === "succeeded" || hA.has(J.status);
      if (!G && !S) {
        Q({ title: "Couldn’t get account details", message: "Something went wrong. Please try again.", retryable: !0, code: "missing_secret" });
        return;
      }
      m = { id: J.id, secret: G ?? "", over: S }, g = 0, E = !1, f();
      const p = J.next_action?.type === "bank_transfer" ? J.next_action.bank : void 0;
      if (!S && !p) {
        Q({ title: "Couldn’t get account details", message: "Try again, or use another method.", retryable: !0, code: "missing_bank_details" });
        return;
      }
      if (h({ details: p ?? null, retryAt: null, checks: 0, failure: null }), I(J, { fresh: !0 })) return;
      h({ phase: "details", busy: !1 }), N(), F(LA(J.poll_after_ms));
    } finally {
      d = !1;
    }
  };
  return { state: A, start: async () => {
    const R = A.phase;
    R !== "idle" && R !== "failed" || await P();
  }, sent: async () => {
    const R = A;
    if (!m || i || R.phase !== "details" && R.phase !== "notSeen") return;
    i = !0;
    const U = R.phase;
    h({ phase: "confirming", checks: R.checks + 1, notice: null });
    const K = Date.now();
    try {
      const j = await z(!0), oe = e.minConfirmMs ?? xn, J = Date.now() - K;
      if (oe > 0 && J < oe && o && (!j || j.status !== "succeeded" && !hA.has(j.status)) && await new Promise((G) => setTimeout(G, oe - Math.max(0, J))), !o || A.phase !== "confirming") return;
      if (!j) {
        h({ phase: U, notice: tA.offline });
        return;
      }
      h({ phase: "notSeen" }), N();
    } finally {
      i = !1;
    }
  }, keepWaiting: () => {
    A.phase === "notSeen" && h({ phase: "details", notice: null });
  }, newDetails: async () => {
    if (A.phase !== "expired" && A.phase !== "failed") return;
    const R = m;
    if (h({ busy: !0, notice: null }), R && !R.over) {
      const U = await z(!0);
      if (!o || U?.status === "succeeded") return;
    }
    await P();
  }, reset: () => {
    t.abort(), t = new AbortController(), f(), m = null, u = null, w = null, E = !1, d = !1, i = !1, g = 0, h(zA());
  }, dispose: W };
}
const Un = "X-Reevit-Client-Secret", Ln = "https://api.reevit.io", jA = 15e3, HA = 75e3;
function jn(e) {
  if (!e) return;
  const A = Number(e);
  if (Number.isFinite(A) && A >= 0) return Math.round(A * 1e3);
  const n = Date.parse(e);
  return Number.isNaN(n) ? void 0 : Math.max(0, n - Date.now());
}
function Hn(e = {}) {
  const A = (e.baseUrl || Ln).replace(/\/$/, "");
  async function n(t, a, l) {
    const u = new AbortController();
    let m = !1;
    const E = setTimeout(() => {
      m = !0, u.abort();
    }, l.timeoutMs), d = () => u.abort();
    l.signal && (l.signal.aborted ? u.abort() : l.signal.addEventListener("abort", d, { once: !0 }));
    const i = {
      "X-Reevit-Client": "@reevit/vue",
      "X-Reevit-Client-Version": nt
    };
    l.body !== void 0 && (i["Content-Type"] = "application/json"), l.clientSecret && (i[Un] = l.clientSecret), l.idempotencyKey && (i["Idempotency-Key"] = l.idempotencyKey);
    try {
      const w = await (e.fetch ?? fetch)(`${A}${a}`, {
        method: t,
        headers: i,
        body: l.body === void 0 ? void 0 : JSON.stringify(l.body),
        signal: u.signal,
        cache: "no-store"
      }), g = await w.json().catch(() => ({}));
      if (!w.ok) {
        const h = String(g.code || g.error || `http_${w.status}`), f = {
          status: w.status,
          code: h,
          message: String(g.message || "Something went wrong. Please try again."),
          // A 5xx after the request left the browser says nothing about what the provider did.
          unknownOutcome: w.status >= 500 && w.status !== 503
        };
        typeof g.can_resend_at == "string" && (f.canResendAt = g.can_resend_at), typeof g.attempts_left == "number" && (f.attemptsLeft = g.attempts_left);
        const Q = jn(w.headers.get("Retry-After"));
        return Q !== void 0 && (f.retryAfterMs = Q), { error: f };
      }
      return { data: g };
    } catch {
      return l.signal?.aborted && !m ? { error: { status: 0, code: "aborted", message: "The request was cancelled.", unknownOutcome: !0 } } : m ? { error: { status: 0, code: "request_timeout", message: "The request timed out.", unknownOutcome: !0 } } : {
        error: {
          status: 0,
          code: "network_error",
          message: "Unable to reach Reevit. Check your connection.",
          unknownOutcome: !0
        }
      };
    } finally {
      clearTimeout(E), l.signal?.removeEventListener("abort", d);
    }
  }
  const o = (t, a) => `/v1/payments/${encodeURIComponent(t)}/${a}`;
  return {
    charge: (t, a, l) => n("POST", `/v1/checkout/sessions/${encodeURIComponent(t)}/charge`, {
      body: a,
      idempotencyKey: a.attempt_token,
      signal: l?.signal,
      timeoutMs: HA
    }),
    status: (t, a, l) => n("GET", o(t, "status") + (l?.check ? "?check=1" : ""), {
      clientSecret: a,
      signal: l?.signal,
      timeoutMs: jA
    }),
    action: (t, a, l, u) => n("POST", o(t, "action"), {
      body: l,
      clientSecret: a,
      signal: u?.signal,
      timeoutMs: jA
    }),
    resend: (t, a, l) => n("POST", o(t, "resend"), {
      // An empty JSON body: the route reads none, and a stable key per click is not needed.
      body: {},
      clientSecret: a,
      signal: l?.signal,
      timeoutMs: HA
    })
  };
}
const mt = {
  mtn: "MTN MoMo",
  telecel: "Telecel Cash",
  airteltigo: "AirtelTigo Money",
  mpesa: "M-Pesa"
};
function wA(e) {
  const A = e.replace(/\D/g, "");
  return A.startsWith("254") && A.length === 12 ? `+254 ${A.slice(3, 6)} ${A.slice(6, 9)} ${A.slice(9)}` : A.startsWith("233") && A.length === 12 ? wA(`0${A.slice(3)}`) : A.length === 10 ? `${A.slice(0, 3)} ${A.slice(3, 6)} ${A.slice(6)}` : e;
}
const gt = (e) => `${Math.floor(e / 60)}:${String(e % 60).padStart(2, "0")}`;
function Jn(e, A) {
  return e / 10 ** IA(A);
}
function ht(e, A, n = () => Date.now()) {
  const o = L(0);
  let t = null;
  const a = () => {
    t && clearInterval(t), t = null;
  };
  return Ot((l) => {
    Se(e) && (t = setInterval(() => o.value += 1, 250), l(a));
  }), sA() && Ke(a), v(() => {
    o.value;
    const l = Se(e);
    if (!l) return { seconds: 0, fraction: 0 };
    const u = Math.max(0, l - n()), m = Math.max(1, l - (Se(A) ?? l - 12e4));
    return { seconds: Math.ceil(u / 1e3), fraction: Math.min(1, u / m) };
  });
}
function qn(e) {
  const A = e.replace(/\s/g, "");
  return /^\d{10}$/.test(A) ? `${A.slice(0, 4)} ${A.slice(4, 7)} ${A.slice(7)}` : e;
}
function Wn(e, A) {
  const n = IA(A);
  return (e / 10 ** n).toFixed(n);
}
async function Kn(e) {
  try {
    return await navigator.clipboard.writeText(e), !0;
  } catch {
    if (typeof document > "u") return !1;
    const A = document.createElement("textarea");
    A.value = e, A.setAttribute("readonly", ""), A.style.cssText = "position:fixed;opacity:0", document.body.append(A), A.select();
    let n = !1;
    try {
      n = document.execCommand("copy");
    } catch {
      n = !1;
    }
    return A.remove(), n;
  }
}
const On = () => typeof navigator < "u" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent) ? "Press ⌘C" : "Press Ctrl+C", Xn = ["data-copy", "data-done", "aria-label"], Vn = 2e3, _n = /* @__PURE__ */ re({
  __name: "BankCopyButton",
  props: {
    label: {},
    value: {}
  },
  emits: ["copied"],
  setup(e, { emit: A }) {
    const n = e, o = A, t = L("idle");
    let a = null;
    Ke(() => a && clearTimeout(a));
    const l = async () => {
      const u = await Kn(n.value);
      t.value = u ? "done" : "failed", o("copied", u ? `${n.label.toLowerCase()} copied` : "Copy failed"), a && clearTimeout(a), a = setTimeout(() => t.value = "idle", Vn);
    };
    return (u, m) => (c(), C("button", {
      type: "button",
      class: "reevit-copy",
      "data-reevit": "copy",
      "data-copy": e.label.toLowerCase(),
      "data-done": t.value === "done" ? "1" : void 0,
      "aria-label": `Copy ${e.label.toLowerCase()}`,
      onClick: l
    }, [
      m[0] || (m[0] = r("svg", {
        viewBox: "0 0 16 16",
        "aria-hidden": "true"
      }, [
        r("rect", {
          x: "5.5",
          y: "5.5",
          width: "7",
          height: "8",
          rx: "1.5"
        }),
        r("path", { d: "M10.5 3.5h-6a1 1 0 0 0-1 1v7" })
      ], -1)),
      r("span", null, M(t.value === "done" ? "Copied" : t.value === "failed" ? k(On)() : "Copy"), 1)
    ], 8, Xn));
  }
}), Ue = /* @__PURE__ */ re({
  __name: "PanelHead",
  props: {
    title: {},
    back: { type: Boolean }
  },
  emits: ["back"],
  setup(e, { emit: A }) {
    const n = A;
    return (o, t) => (c(), C("div", {
      class: Qe(e.back ? "reevit-panel-head" : "reevit-panel-head reevit-panel-head--plain")
    }, [
      e.back ? (c(), C("button", {
        key: 0,
        type: "button",
        class: "reevit-back",
        "data-reevit": "back",
        "aria-label": "Back to payment methods",
        onClick: t[0] || (t[0] = (a) => n("back"))
      }, [...t[1] || (t[1] = [
        r("svg", {
          viewBox: "0 0 16 16",
          "aria-hidden": "true"
        }, [
          r("path", { d: "M10 3.5L5.5 8l4.5 4.5" })
        ], -1)
      ])])) : x("", !0),
      r("h2", {
        class: Qe(e.back ? "reevit-panel-title" : "reevit-panel-title reevit-sr"),
        tabindex: "-1",
        "data-reevit": "panel-title"
      }, M(e.title), 3)
    ], 2));
  }
}), $n = ["data-reevit-theme"], Bt = /* @__PURE__ */ Symbol("reevit-scope"), he = /* @__PURE__ */ re({
  __name: "Scope",
  props: {
    dark: { type: Boolean }
  },
  setup(e) {
    const A = Xt(Bt, !1);
    return (n, o) => k(A) ? Le(n.$slots, "default", {}, void 0, void 0, 0) : (c(), C("div", {
      key: 1,
      class: "reevit-root reevit-root--inline",
      "data-reevit-theme": e.dark ? "dark" : void 0
    }, [
      Le(n.$slots, "default")
    ], 8, $n));
  }
}), eo = ["data-state", "data-payment-id"], Ao = {
  class: "reevit-bank",
  "data-reevit": "bank-details"
}, to = { class: "reevit-bank-cell" }, no = { class: "reevit-expiry" }, oo = {
  "data-reevit": "status",
  role: "status",
  "aria-live": "polite"
}, ao = ["disabled"], ro = { class: "reevit-expiry" }, so = {
  class: "reevit-mono",
  "data-reevit": "countdown",
  role: "timer",
  "aria-label": "Time left"
}, io = {
  key: 0,
  class: "reevit-status",
  "data-reevit": "status",
  role: "status",
  "aria-live": "polite"
}, lo = {
  class: "reevit-sr",
  role: "status",
  "aria-live": "polite"
}, co = /* @__PURE__ */ re({
  __name: "BankDetailsPanel",
  props: {
    bank: {},
    details: {},
    currency: {},
    amountText: {},
    back: { type: Boolean },
    now: { type: Function }
  },
  emits: ["back"],
  setup(e, { emit: A }) {
    const n = e, o = A, t = v(() => n.bank.state), a = ht(
      () => t.value.expiresAt,
      () => t.value.startedAt,
      () => (n.now ?? Date.now)()
    ), l = L(""), u = v(() => t.value.phase === "expired"), m = v(() => {
      const E = n.details, d = [
        { label: "Bank", text: E.bank },
        { label: "Account number", text: qn(E.account_number), raw: E.account_number.replace(/\s/g, ""), mono: !0 }
      ];
      return E.account_name && d.push({ label: "Account name", text: E.account_name }), d.push({ label: "Amount", text: n.amountText, raw: Wn(E.amount, n.currency), mono: !0 }), d;
    });
    return (E, d) => (c(), H(he, null, {
      default: ue(() => [
        De(Ue, {
          title: "Bank transfer",
          back: e.back,
          onBack: d[0] || (d[0] = (i) => o("back"))
        }, null, 8, ["back"]),
        r("div", {
          "data-reevit": "bank",
          "data-state": u.value ? "expired" : "live",
          "data-payment-id": t.value.attempt?.id
        }, [
          r("ul", Ao, [
            (c(!0), C($, null, Me(m.value, (i) => (c(), C("li", {
              key: i.label
            }, [
              r("div", to, [
                r("small", null, M(i.label), 1),
                r("span", {
                  class: Qe(i.mono ? "reevit-bank-value reevit-mono" : "reevit-bank-value")
                }, M(i.text), 3)
              ]),
              i.raw !== void 0 ? (c(), H(_n, {
                key: 0,
                label: i.label,
                value: i.raw,
                onCopied: d[1] || (d[1] = (w) => l.value = w)
              }, null, 8, ["label", "value"])) : x("", !0)
            ]))), 128))
          ]),
          u.value ? (c(), C($, { key: 0 }, [
            r("p", no, [
              r("span", oo, M(t.value.notice ?? "These details have expired."), 1)
            ]),
            r("button", {
              type: "button",
              class: "reevit-cta",
              "data-reevit": "cta",
              "data-first": "",
              disabled: t.value.busy,
              onClick: d[2] || (d[2] = (i) => e.bank.newDetails())
            }, "Get new details", 8, ao)
          ], 64)) : (c(), C($, { key: 1 }, [
            r("p", ro, [
              d[4] || (d[4] = r("span", null, "Expires in", -1)),
              r("span", so, M(k(gt)(k(a).seconds)), 1)
            ]),
            t.value.notice ? (c(), C("p", io, M(t.value.notice), 1)) : x("", !0),
            r("button", {
              type: "button",
              class: "reevit-cta",
              "data-reevit": "cta",
              "data-first": "",
              onClick: d[3] || (d[3] = (i) => e.bank.sent())
            }, "I’ve sent it")
          ], 64)),
          r("span", lo, M(l.value), 1)
        ], 8, eo)
      ]),
      _: 1
    }));
  }
}), uo = ["data-failure"], mo = {
  class: "reevit-panel-title",
  tabindex: "-1",
  "data-reevit": "panel-title"
}, go = { class: "reevit-text" }, ho = ["disabled"], Bo = {
  key: 2,
  class: "reevit-links"
}, Eo = ["data-first"], wo = /* @__PURE__ */ re({
  __name: "BankFailurePanel",
  props: {
    bank: {},
    failure: {},
    canChooseAnother: { type: Boolean }
  },
  emits: ["chooseAnother", "close"],
  setup(e, { emit: A }) {
    const n = A;
    return (o, t) => (c(), H(he, null, {
      default: ue(() => [
        r("div", {
          class: "reevit-result reevit-result--prompt",
          "data-reevit": "failure",
          "data-failure": e.failure.code
        }, [
          r("h2", mo, [
            t[3] || (t[3] = r("span", {
              class: "reevit-fail-dot",
              "aria-hidden": "true"
            }, null, -1)),
            le(M(e.failure.title), 1)
          ]),
          r("p", go, M(e.failure.message), 1),
          e.failure.retryable ? (c(), C("button", {
            key: 0,
            type: "button",
            class: "reevit-cta",
            "data-reevit": "cta",
            "data-first": "",
            disabled: e.bank.state.busy,
            onClick: t[0] || (t[0] = (a) => e.bank.start())
          }, "Try again", 8, ho)) : e.canChooseAnother ? x("", !0) : (c(), C("button", {
            key: 1,
            type: "button",
            class: "reevit-cta",
            "data-reevit": "cta",
            "data-first": "",
            onClick: t[1] || (t[1] = (a) => n("close"))
          }, "Close")),
          e.canChooseAnother ? (c(), C("div", Bo, [
            r("button", {
              type: "button",
              class: "reevit-link",
              "data-reevit": "choose-another",
              "data-first": e.failure.retryable ? void 0 : "",
              onClick: t[2] || (t[2] = (a) => n("chooseAnother"))
            }, "Choose another method", 8, Eo)
          ])) : x("", !0)
        ], 8, uo)
      ]),
      _: 1
    }));
  }
}), fo = { "data-reevit": "bank-not-seen" }, Co = {
  key: 0,
  class: "reevit-status",
  "data-reevit": "status",
  role: "status",
  "aria-live": "polite"
}, Qo = /* @__PURE__ */ re({
  __name: "BankNotSeenPanel",
  props: {
    bank: {}
  },
  setup(e) {
    const A = e, n = v(() => A.bank.state.notice);
    return (o, t) => (c(), H(he, null, {
      default: ue(() => [
        r("div", fo, [
          t[2] || (t[2] = r("h2", {
            class: "reevit-panel-title",
            tabindex: "-1",
            "data-reevit": "panel-title"
          }, [
            r("span", {
              class: "reevit-fail-dot",
              "aria-hidden": "true"
            }),
            le("We haven’t seen it yet ")
          ], -1)),
          t[3] || (t[3] = r("p", { class: "reevit-text" }, "Transfers can take a few minutes to arrive.", -1)),
          n.value ? (c(), C("p", Co, M(n.value), 1)) : x("", !0),
          r("button", {
            type: "button",
            class: "reevit-cta",
            "data-reevit": "cta",
            "data-first": "",
            onClick: t[0] || (t[0] = (a) => e.bank.sent())
          }, "Check again"),
          r("button", {
            type: "button",
            class: "reevit-cta-secondary",
            "data-reevit": "keep-waiting",
            onClick: t[1] || (t[1] = (a) => e.bank.keepWaiting())
          }, "Keep waiting")
        ])
      ]),
      _: 1
    }));
  }
}), vo = ["data-reevit-theme"], Io = { class: "reevit-brand" }, po = ["src"], Do = {
  key: 1,
  class: "reevit-brand-initial",
  "aria-hidden": "true"
}, Mo = {
  class: "reevit-amount reevit-mono",
  "data-reevit": "amount"
}, Go = {
  key: 0,
  class: "reevit-ref",
  "data-reevit": "ref"
}, Yo = ["data-kind", "data-provider", "src", "alt"], yo = { class: "reevit-confirm-box" }, bo = {
  class: "reevit-sr",
  role: "status",
  "aria-live": "polite",
  "data-reevit": "live"
}, ko = 'button,input,a[href],[tabindex]:not([tabindex="-1"])', No = /* @__PURE__ */ re({
  __name: "CheckoutShell",
  props: {
    theme: {},
    styleVars: {},
    brandName: {},
    logoUrl: {},
    hasBrandName: { type: Boolean },
    amountText: {},
    orderRef: {},
    footerProvider: {},
    viewKey: {},
    announce: {},
    confirmOpen: { type: Boolean }
  },
  emits: ["requestClose", "stay", "leave"],
  setup(e, { emit: A }) {
    const n = e, o = A;
    Vt(Bt, !0);
    const t = `reevit-title-${rA()}`, a = `reevit-confirm-title-${rA()}`, l = L(null), u = L(null), m = L(null), E = L(null), d = L(null), i = L(""), w = v(() => n.confirmOpen ? { inert: "" } : {});
    let g = null, h = null, f = 0;
    const Q = () => {
      const I = m.value;
      if (!I) return;
      (I.querySelector("[data-first]") ?? I.querySelector('[data-reevit="panel-title"]'))?.focus({ preventScroll: !0 });
    }, z = () => {
      i.value = "", cancelAnimationFrame(f), f = requestAnimationFrame(() => {
        i.value = n.announce;
      });
    }, F = (I) => {
      const b = l.value;
      if (!b) return;
      const W = document.activeElement;
      if (W && W !== document.body && !b.contains(W)) return;
      if (I.key === "Escape") {
        I.preventDefault(), n.confirmOpen ? o("stay") : o("requestClose");
        return;
      }
      if (I.key !== "Tab") return;
      const P = n.confirmOpen ? E.value : u.value;
      if (!P) return;
      const T = Array.from(P.querySelectorAll(ko)).filter(
        (we) => !we.disabled && !we.closest("[inert],[hidden]")
      );
      if (!T.length) return;
      const V = T[0], ee = T[T.length - 1];
      !W || !P.contains(W) ? (I.preventDefault(), V.focus()) : I.shiftKey && (W === V || !T.includes(W)) ? (I.preventDefault(), ee.focus()) : !I.shiftKey && W === ee && (I.preventDefault(), V.focus());
    };
    iA(() => {
      document.addEventListener("keydown", F, !0), Q(), z();
    }), typeof document < "u" && (h = document.activeElement), Oe(() => {
      document.removeEventListener("keydown", F, !0), cancelAnimationFrame(f), h instanceof HTMLElement && h.isConnected && h.focus({ preventScroll: !0 });
    }), Ce(
      () => n.viewKey,
      async () => {
        await SA(), Q(), z();
      }
    ), Ce(
      () => n.confirmOpen,
      async (I) => {
        if (I) {
          g = document.activeElement, await SA(), d.value?.focus({ preventScroll: !0 }), i.value = "Leave checkout? Your payment hasn’t finished.";
          return;
        }
        const b = g;
        g = null, b instanceof HTMLElement && b.isConnected && b.focus({ preventScroll: !0 });
      }
    );
    const N = (I) => {
      I.target === I.currentTarget && o("requestClose");
    };
    return (I, b) => (c(), C("div", {
      ref_key: "rootRef",
      ref: l,
      class: "reevit-root",
      style: Ee(e.styleVars),
      "data-reevit": "root",
      "data-reevit-theme": e.theme
    }, [
      r("div", {
        class: "reevit-scrim",
        "data-reevit": "scrim",
        onClick: N
      }, [
        r("div", {
          ref_key: "dialogRef",
          ref: u,
          class: "reevit-dialog",
          role: "dialog",
          "aria-modal": "true",
          "aria-labelledby": t
        }, [
          b[7] || (b[7] = r("i", {
            class: "reevit-grabber",
            "aria-hidden": "true"
          }, null, -1)),
          r("header", eA({
            class: "reevit-header",
            "data-reevit": "header"
          }, w.value), [
            r("div", Io, [
              e.logoUrl ? (c(), C("img", {
                key: 0,
                class: "reevit-brand-logo",
                src: e.logoUrl,
                alt: ""
              }, null, 8, po)) : e.hasBrandName ? (c(), C("span", Do, M(e.brandName.charAt(0).toUpperCase()), 1)) : x("", !0),
              r("h1", {
                id: t,
                class: "reevit-title",
                "data-reevit": "title"
              }, M(e.brandName), 1)
            ]),
            r("button", {
              type: "button",
              class: "reevit-close",
              "data-reevit": "close",
              "aria-label": "Close checkout",
              onClick: b[0] || (b[0] = (W) => o("requestClose"))
            }, [...b[3] || (b[3] = [
              r("svg", {
                viewBox: "0 0 16 16",
                "aria-hidden": "true"
              }, [
                r("path", { d: "M4 4l8 8M12 4l-8 8" })
              ], -1)
            ])])
          ], 16),
          r("div", eA({ class: "reevit-summary" }, w.value), [
            r("span", Mo, M(e.amountText), 1),
            e.orderRef ? (c(), C("span", Go, M(e.orderRef), 1)) : x("", !0)
          ], 16),
          r("div", eA({
            ref_key: "bodyRef",
            ref: m,
            class: "reevit-body",
            "data-reevit": "body"
          }, w.value), [
            Le(I.$slots, "default")
          ], 16),
          r("footer", eA({
            class: "reevit-footer",
            "data-reevit": "footer"
          }, w.value), [
            b[5] || (b[5] = r("span", null, "Secured by Reevit", -1)),
            e.footerProvider ? (c(), C($, { key: 0 }, [
              b[4] || (b[4] = r("span", {
                class: "reevit-footer-sep",
                "aria-hidden": "true"
              }, null, -1)),
              r("img", {
                class: "reevit-footer-logo",
                "data-reevit": "footer-logo",
                "data-kind": e.footerProvider.kind,
                "data-provider": e.footerProvider.id,
                src: e.footerProvider.src,
                alt: e.footerProvider.name
              }, null, 8, Yo)
            ], 64)) : x("", !0)
          ], 16),
          e.confirmOpen ? (c(), C("div", {
            key: 0,
            ref_key: "confirmRef",
            ref: E,
            class: "reevit-confirm",
            "data-reevit": "confirm",
            role: "alertdialog",
            "aria-modal": "true",
            "aria-labelledby": a
          }, [
            r("div", yo, [
              r("h2", {
                id: a,
                tabindex: "-1"
              }, "Leave checkout?"),
              b[6] || (b[6] = r("p", null, "Your payment hasn’t finished.", -1)),
              r("button", {
                ref_key: "stayRef",
                ref: d,
                type: "button",
                class: "reevit-cta",
                "data-reevit": "stay",
                onClick: b[1] || (b[1] = (W) => o("stay"))
              }, "Keep paying", 512),
              r("button", {
                type: "button",
                class: "reevit-cta-secondary",
                "data-reevit": "leave",
                onClick: b[2] || (b[2] = (W) => o("leave"))
              }, "Leave")
            ])
          ], 512)) : x("", !0)
        ], 512)
      ]),
      r("div", bo, M(i.value), 1)
    ], 12, vo));
  }
}), Ro = {
  class: "reevit-result",
  "data-reevit": "failure"
}, So = {
  class: "reevit-panel-title",
  tabindex: "-1",
  "data-reevit": "panel-title"
}, To = { class: "reevit-text" }, Zo = /* @__PURE__ */ re({
  __name: "FailurePanel",
  props: {
    title: {},
    message: {}
  },
  emits: ["retry"],
  setup(e, { emit: A }) {
    const n = A;
    return (o, t) => (c(), C("div", Ro, [
      r("h2", So, [
        t[1] || (t[1] = r("span", {
          class: "reevit-fail-dot",
          "aria-hidden": "true"
        }, null, -1)),
        le(M(e.title), 1)
      ]),
      r("p", To, M(e.message), 1),
      r("button", {
        type: "button",
        class: "reevit-cta",
        "data-reevit": "cta",
        "data-first": "",
        onClick: t[0] || (t[0] = (a) => n("retry"))
      }, "Try again")
    ]));
  }
}), xo = {
  class: "reevit-result",
  "data-reevit": "unconfirmed"
}, Fo = /* @__PURE__ */ re({
  __name: "UnconfirmedPanel",
  emits: ["done"],
  setup(e, { emit: A }) {
    const n = A;
    return (o, t) => (c(), C("div", xo, [
      t[1] || (t[1] = r("h2", {
        class: "reevit-panel-title",
        tabindex: "-1",
        "data-reevit": "panel-title"
      }, "We’re still confirming this payment", -1)),
      t[2] || (t[2] = r("p", { class: "reevit-text" }, "If you were charged, you don’t need to pay again. The merchant will be told as soon as it clears.", -1)),
      r("button", {
        type: "button",
        class: "reevit-cta",
        "data-reevit": "done",
        "data-first": "",
        onClick: t[0] || (t[0] = (a) => n("done"))
      }, "Done")
    ]));
  }
}), Po = [
  ["slow", 8e3],
  ["long", 45e3]
], zo = [[62, 118], [48, 84], [74, 136]];
function Uo(e, A) {
  switch (e) {
    case "slow":
      return { title: `Waiting for ${A}`, message: `${A} is taking longer than usual. You don’t need to pay again.` };
    case "long":
      return { title: `Still waiting for ${A}`, message: "You can close this. The merchant will be told as soon as it clears." };
    default:
      return { title: "Confirming your payment", message: "You don’t need to pay again." };
  }
}
const Lo = ["data-phase"], jo = { class: "reevit-confirming-text" }, Ho = {
  class: "reevit-panel-title",
  tabindex: "-1",
  "data-reevit": "panel-title"
}, Jo = { class: "reevit-text" }, qo = {
  class: "reevit-shimmer",
  "aria-hidden": "true"
}, Wo = {
  class: "reevit-sr",
  role: "status"
}, Ko = /* @__PURE__ */ re({
  __name: "ConfirmingPanel",
  props: {
    provider: {}
  },
  setup(e) {
    const A = e, n = L("checking"), o = v(() => Uo(n.value, A.provider));
    let t = [];
    return iA(() => {
      t = Po.map(([a, l]) => setTimeout(() => {
        n.value = a;
      }, l));
    }), Oe(() => t.forEach(clearTimeout)), (a, l) => (c(), H(he, null, {
      default: ue(() => [
        r("div", {
          class: "reevit-confirming",
          "data-reevit": "confirming",
          "data-phase": n.value
        }, [
          r("div", jo, [
            r("h2", Ho, M(o.value.title), 1),
            r("p", Jo, M(o.value.message), 1)
          ]),
          r("div", qo, [
            (c(!0), C($, null, Me(k(zo), ([u, m]) => (c(), C("div", { key: u }, [
              r("i", {
                style: Ee({ width: `${u}px` })
              }, null, 4),
              r("i", {
                style: Ee({ width: `${m}px` })
              }, null, 4)
            ]))), 128))
          ]),
          r("span", Wo, M(n.value === "checking" ? "" : `${o.value.title}. ${o.value.message}`), 1)
        ], 8, Lo)
      ]),
      _: 1
    }));
  }
}), Oo = {
  key: 0,
  class: "reevit-opening",
  "data-reevit": "status",
  role: "status"
}, Xo = {
  key: 1,
  class: "reevit-processing",
  "data-reevit": "processing"
}, Vo = {
  class: "reevit-panel-title",
  tabindex: "-1",
  "data-reevit": "panel-title"
}, _o = {
  key: 0,
  class: "reevit-text"
}, Re = /* @__PURE__ */ re({
  __name: "LoadingState",
  props: {
    title: { default: "Please wait" },
    message: {},
    variant: { default: "block" }
  },
  setup(e) {
    return (A, n) => (c(), H(he, null, {
      default: ue(() => [
        e.variant === "line" ? (c(), C("p", Oo, [
          n[0] || (n[0] = r("span", {
            class: "reevit-spin",
            "aria-hidden": "true"
          }, null, -1)),
          le(M(e.title), 1)
        ])) : (c(), C("div", Xo, [
          n[1] || (n[1] = r("span", {
            class: "reevit-spin reevit-spin--lg",
            "aria-hidden": "true"
          }, null, -1)),
          r("h2", Vo, M(e.title), 1),
          e.message ? (c(), C("p", _o, M(e.message), 1)) : x("", !0)
        ]))
      ]),
      _: 1
    }));
  }
}), Et = "data:image/png;base64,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pUw6VsmF24mCy1N3+jsnmvdbxZ8tQ1SKqF89EVtItMO5SqzcLBWDJ3J0AgHGa4LcybBTFfKlZqasnmiuKEouJHqFQHzJKUpFPQFdbjVLefVwpNcmj+e0FAKcsgt755zFH9STrza1Xahf5d6/sZ2xhosABgcBEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAQABAAEAAaDLN1N/AQPz97/9H4IYP5ZySOelAAAAAElFTkSuQmCC", wt = "data:image/png;base64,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", ft = "data:image/png;base64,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", Ct = "data:image/png;base64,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", Qt = "data:image/png;base64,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", fA = "data:image/png;base64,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", vt = "data:image/png;base64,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", It = "data:image/png;base64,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", CA = {
  card: "Card",
  mobile_money: "Mobile money",
  bank_transfer: "Bank transfer",
  apple_pay: "Apple Pay",
  google_pay: "Google Pay"
}, $o = ["card", "mobile_money", "bank_transfer", "apple_pay", "google_pay"];
function QA(e, A) {
  const n = (A || "GHS").toUpperCase(), o = IA(n), t = (e || 0) / 10 ** o;
  return `${n} ${t.toLocaleString("en-GB", { minimumFractionDigits: o, maximumFractionDigits: o })}`;
}
function ea(e) {
  return {
    GHS: "GH",
    NGN: "NG",
    KES: "KE",
    ZAR: "ZA",
    USD: "US",
    GBP: "GB",
    EUR: "EU"
  }[e.toUpperCase()] || "GH";
}
function vA(e, A) {
  const n = e.toUpperCase(), o = (t, a) => ({ key: t, src: a });
  return A === "card" ? [o("visa", It), o("mastercard", Ct)] : A === "apple_pay" ? [o("apple_pay", wt)] : A === "google_pay" ? [o("google_pay", ft)] : A === "mobile_money" ? n === "GH" ? [o("mtn", fA), o("telecel", vt), o("airteltigo", Et)] : n === "KE" ? [o("mpesa", Qt)] : [o("mtn", fA)] : [];
}
const BA = {
  mtn: /^(0|233|\+233)?(24|54|55|59)\d{7}$/,
  telecel: /^(0|233|\+233)?(20|50)\d{7}$/,
  airteltigo: /^(0|233|\+233)?(26|27|56|57)\d{7}$/
};
function JA(e, A) {
  const n = e.replace(/[\s-]/g, "");
  return A && BA[A] ? BA[A].test(n) : Object.values(BA).some((o) => o.test(n));
}
function EA(e) {
  let A = e.replace(/[\s-]/g, "");
  return A.startsWith("+233") ? A = "0" + A.slice(4) : A.startsWith("233") && (A = "0" + A.slice(3)), !A.startsWith("0") || A.length < 3 ? null : rn(A);
}
const Aa = {
  class: "reevit-list",
  "data-reevit": "list",
  "aria-label": "Payment methods"
}, ta = ["data-method", "data-first", "disabled", "onClick"], na = { class: "reevit-row-label" }, oa = {
  class: "reevit-marks",
  "data-reevit": "marks",
  "aria-hidden": "true"
}, aa = ["src", "data-mark"], ra = /* @__PURE__ */ re({
  __name: "MethodList",
  props: {
    methods: {},
    country: {},
    disabled: { type: Boolean }
  },
  emits: ["pick"],
  setup(e, { emit: A }) {
    const n = A;
    return (o, t) => (c(), C($, null, [
      r("ul", Aa, [
        (c(!0), C($, null, Me(e.methods, (a, l) => (c(), C("li", { key: a }, [
          r("button", {
            type: "button",
            class: "reevit-row",
            "data-reevit": "row",
            "data-method": a,
            "data-first": l === 0 ? "" : void 0,
            disabled: e.disabled,
            onClick: (u) => n("pick", a)
          }, [
            r("span", na, M(k(CA)[a]), 1),
            r("span", oa, [
              (c(!0), C($, null, Me(k(vA)(e.country, a), (u) => (c(), C("img", {
                key: u.key,
                src: u.src,
                "data-mark": u.key,
                alt: ""
              }, null, 8, aa))), 128))
            ]),
            t[0] || (t[0] = r("span", {
              class: "reevit-chevron",
              "aria-hidden": "true"
            }, [
              r("svg", {
                viewBox: "0 0 16 16",
                "aria-hidden": "true"
              }, [
                r("path", { d: "M6 3.5L10.5 8 6 12.5" })
              ])
            ], -1))
          ], 8, ta)
        ]))), 128))
      ]),
      t[1] || (t[1] = r("h2", {
        class: "reevit-sr",
        tabindex: "-1",
        "data-reevit": "panel-title"
      }, "Choose a payment method", -1))
    ], 64));
  }
}), sa = { class: "reevit-field" }, ia = {
  key: 0,
  class: "reevit-prefix",
  "aria-hidden": "true"
}, la = ["placeholder", "value", "disabled", "aria-invalid", "aria-describedby"], ca = {
  key: 1,
  class: "reevit-suffix",
  "aria-hidden": "true"
}, da = ["src", "data-mark"], ua = {
  key: 0,
  class: "reevit-group"
}, ma = { class: "reevit-networks" }, ga = ["aria-pressed", "disabled", "onClick"], ha = ["src", "data-mark"], Ba = {
  key: 1,
  class: "reevit-status",
  "data-reevit": "status",
  role: "status",
  "aria-live": "polite"
}, Ea = ["disabled"], wa = ["disabled"], qA = /* @__PURE__ */ re({
  __name: "MobileMoneyForm",
  props: {
    initialPhone: { default: "" },
    loading: { type: Boolean },
    hideCancel: { type: Boolean },
    mode: { default: "network" },
    submitLabel: { default: "Continue" },
    networks: {},
    notice: {}
  },
  emits: ["submit", "cancel"],
  setup(e, { emit: A }) {
    const n = e, o = A, t = [
      { id: "mtn", name: "MTN" },
      { id: "telecel", name: "Telecel" },
      { id: "airteltigo", name: "AirtelTigo" }
    ], a = (P) => P.replace(/\D/g, "");
    function l(P) {
      if (P.startsWith("+")) return "+" + a(P).slice(0, 12);
      const T = a(P).slice(0, 10);
      return [T.slice(0, 3), T.slice(3, 6), T.slice(6)].filter(Boolean).join(" ");
    }
    function u(P) {
      let T = a(P);
      return T.startsWith("254") && (T = T.slice(3)), T.replace(/^0/, "").slice(0, 9);
    }
    const m = (P) => (u(P).match(/.{1,3}/g) || []).join(" "), E = v(() => n.mode === "mpesa"), d = `reevit-phone-${rA()}`, i = `${d}-error`, w = `${d}-network-error`, g = L(E.value ? m(n.initialPhone) : l(n.initialPhone)), h = L(
      E.value ? "mpesa" : n.initialPhone ? EA(n.initialPhone) : null
    );
    let f = !E.value && n.initialPhone ? EA(n.initialPhone) : null;
    const Q = L(null), z = L(null), F = (P) => {
      const T = P.target;
      if (Q.value = null, E.value) {
        g.value = m(T.value), T.value = g.value;
        return;
      }
      const V = l(T.value.replace(/[^0-9+]/g, ""));
      g.value = V, T.value = V;
      const ee = EA(V.replace(/\s/g, ""));
      ee && ee !== f && (h.value = ee, z.value = null), f = ee;
    }, N = () => {
      if (E.value) {
        const T = u(g.value);
        if (T.length !== 9 || !/^[17]/.test(T)) {
          Q.value = "Enter a valid M-Pesa number";
          return;
        }
        o("submit", { phone: `254${T}`, network: "mpesa" });
        return;
      }
      const P = g.value.replace(/\s/g, "");
      if (!P || !JA(P)) {
        Q.value = "Enter a 10-digit number, like 024 412 8890";
        return;
      }
      if (!h.value) {
        z.value = "Choose your network";
        return;
      }
      if (!JA(P, h.value)) {
        Q.value = "This number doesn’t match the selected network";
        return;
      }
      o("submit", { phone: P, network: h.value });
    }, I = v(
      () => n.networks?.length ? t.filter((P) => n.networks.includes(P.id)) : t
    ), b = v(() => E.value ? [] : vA("GH", "mobile_money")), W = v(() => E.value ? vA("KE", "mobile_money")[0] : void 0);
    return (P, T) => (c(), H(he, null, {
      default: ue(() => [
        r("form", {
          class: "reevit-form",
          "data-reevit": "momo-form",
          novalidate: "",
          onSubmit: _A(N, ["prevent"])
        }, [
          r("div", sa, [
            r("label", { for: d }, M(E.value ? "M-Pesa number" : "Mobile money number"), 1),
            r("div", {
              class: Qe(k(et)("reevit-input", E.value && "reevit-input--prefixed", !!Q.value && "reevit-input--invalid"))
            }, [
              E.value ? (c(), C("span", ia, "+254")) : x("", !0),
              r("input", {
                id: d,
                type: "tel",
                inputmode: "tel",
                class: "reevit-mono",
                autocomplete: "tel-national",
                placeholder: E.value ? "712 345 678" : "024 412 8890",
                value: g.value,
                disabled: e.loading,
                "aria-invalid": Q.value ? "true" : void 0,
                "aria-describedby": Q.value ? i : void 0,
                "data-first": "",
                onInput: F
              }, null, 40, la),
              W.value ? (c(), C("span", ca, [
                r("img", {
                  src: W.value.src,
                  "data-mark": W.value.key,
                  alt: ""
                }, null, 8, da)
              ])) : x("", !0)
            ], 2),
            Q.value ? (c(), C("p", {
              key: 0,
              id: i,
              class: "reevit-error",
              role: "alert"
            }, M(Q.value), 1)) : x("", !0)
          ]),
          E.value ? x("", !0) : (c(), C("fieldset", ua, [
            T[1] || (T[1] = r("legend", null, "Network", -1)),
            r("div", ma, [
              (c(!0), C($, null, Me(I.value, (V) => (c(), C("button", {
                key: V.id,
                type: "button",
                class: "reevit-network",
                "aria-pressed": h.value === V.id,
                disabled: e.loading,
                onClick: (ee) => {
                  h.value = V.id, z.value = null;
                }
              }, [
                b.value.find((ee) => ee.key === V.id) ? (c(), C("img", {
                  key: 0,
                  src: b.value.find((ee) => ee.key === V.id).src,
                  "data-mark": V.id,
                  alt: ""
                }, null, 8, ha)) : x("", !0),
                le(M(V.name), 1)
              ], 8, ga))), 128))
            ]),
            z.value ? (c(), C("p", {
              key: 0,
              id: w,
              class: "reevit-error",
              role: "alert"
            }, M(z.value), 1)) : x("", !0)
          ])),
          e.notice ? (c(), C("p", Ba, M(e.notice), 1)) : x("", !0),
          r("button", {
            type: "submit",
            class: "reevit-cta",
            "data-reevit": "cta",
            disabled: e.loading
          }, M(e.loading ? "Please wait" : e.submitLabel), 9, Ea),
          e.hideCancel ? x("", !0) : (c(), C("button", {
            key: 2,
            type: "button",
            class: "reevit-cta-secondary",
            disabled: e.loading,
            onClick: T[0] || (T[0] = (V) => o("cancel"))
          }, " Back ", 8, wa))
        ], 32)
      ]),
      _: 1
    }));
  }
}), fa = ["data-kind"], Ca = {
  class: "reevit-panel-title",
  tabindex: "-1",
  "data-reevit": "panel-title"
}, Qa = { class: "reevit-text" }, va = { class: "reevit-mono" }, Ia = { class: "reevit-mono" }, pa = { class: "reevit-field" }, Da = ["id", "aria-label", "value", "disabled", "aria-invalid", "aria-describedby"], Ma = ["id"], Ga = ["disabled"], Ya = { class: "reevit-links" }, ya = /* @__PURE__ */ re({
  __name: "MomoCodePanel",
  props: {
    charge: {}
  },
  setup(e) {
    const A = e, n = rA(), o = L(""), t = v(() => A.charge.state), a = v(() => t.value.codeKind === "voucher"), l = v(() => t.value.attempt?.next_action), u = v(() => t.value.phase === "submitting"), m = v(() => o.value.replace(/\D/g, "").length >= 4), E = (i) => {
      const w = i.target;
      o.value = w.value.replace(/[^\d]/g, "").slice(0, 8), w.value = o.value;
    }, d = () => {
      !m.value || u.value || A.charge.submitCode(o.value.replace(/\s/g, ""));
    };
    return (i, w) => (c(), H(he, null, {
      default: ue(() => [
        r("div", {
          "data-reevit": "momo-code",
          "data-kind": a.value ? "voucher" : "otp"
        }, [
          r("h2", Ca, M(a.value ? "Enter your voucher" : "Enter your code"), 1),
          r("p", Qa, [
            a.value ? (c(), C($, { key: 0 }, [
              l.value?.voucher?.ussd ? (c(), C($, { key: 0 }, [
                w[1] || (w[1] = le("Dial ", -1)),
                r("span", va, M(l.value.voucher.ussd), 1),
                w[2] || (w[2] = le(" for your voucher.", -1))
              ], 64)) : (c(), C($, { key: 1 }, [
                le(M(l.value?.voucher?.hint ?? "Get a voucher from your phone’s menu."), 1)
              ], 64))
            ], 64)) : (c(), C($, { key: 1 }, [
              w[3] || (w[3] = le("Sent to ", -1)),
              r("span", Ia, M(l.value?.phone_masked ?? "your phone"), 1),
              w[4] || (w[4] = le(".", -1))
            ], 64))
          ]),
          r("form", {
            class: "reevit-form reevit-code-form",
            novalidate: "",
            onSubmit: _A(d, ["prevent"])
          }, [
            r("div", pa, [
              r("div", {
                class: Qe(t.value.codeError ? "reevit-input reevit-input--invalid" : "reevit-input")
              }, [
                r("input", {
                  id: k(n),
                  "aria-label": a.value ? "Voucher code" : "Code",
                  class: "reevit-mono",
                  type: "text",
                  inputmode: "numeric",
                  autocomplete: "one-time-code",
                  maxlength: "8",
                  placeholder: "••••••",
                  value: o.value,
                  disabled: u.value,
                  "aria-invalid": t.value.codeError ? "true" : void 0,
                  "aria-describedby": t.value.codeError ? `${k(n)}-error` : void 0,
                  "data-first": "",
                  onInput: E
                }, null, 40, Da)
              ], 2),
              t.value.codeError ? (c(), C("p", {
                key: 0,
                id: `${k(n)}-error`,
                class: "reevit-error",
                role: "alert"
              }, M(t.value.codeError), 9, Ma)) : x("", !0)
            ]),
            r("button", {
              type: "submit",
              class: "reevit-cta",
              "data-reevit": "cta",
              disabled: !m.value || u.value
            }, M(u.value ? "Please wait" : "Continue"), 9, Ga),
            r("div", Ya, [
              r("button", {
                type: "button",
                class: "reevit-link",
                "data-reevit": "change-number",
                onClick: w[0] || (w[0] = (g) => e.charge.useAnotherNumber())
              }, "Use another number")
            ])
          ], 32)
        ], 8, fa)
      ]),
      _: 1
    }));
  }
}), ba = ["data-failure"], ka = {
  class: "reevit-panel-title",
  tabindex: "-1",
  "data-reevit": "panel-title"
}, Na = { class: "reevit-text" }, Ra = {
  key: 0,
  class: "reevit-status",
  "data-reevit": "status",
  role: "status",
  "aria-live": "polite"
}, Sa = ["disabled"], Ta = {
  key: 4,
  class: "reevit-links"
}, Za = ["data-first"], xa = /* @__PURE__ */ re({
  __name: "MomoFailurePanel",
  props: {
    charge: {},
    failure: {},
    canChooseAnother: { type: Boolean }
  },
  emits: ["chooseAnother", "close"],
  setup(e, { emit: A }) {
    const n = e, o = A, t = v(() => n.charge.state), a = v(() => n.failure.kind === "timeout" && !t.value.resendClosed), l = v(() => n.failure.kind === "exhausted" || !n.failure.retryable), u = v(() => l.value ? null : a.value ? { label: "Send a new prompt", busy: t.value.resending } : { label: "Try again", busy: !1 }), m = () => a.value ? n.charge.resend() : n.charge.retry();
    return (E, d) => (c(), H(he, null, {
      default: ue(() => [
        r("div", {
          class: "reevit-result reevit-result--prompt",
          "data-reevit": "failure",
          "data-failure": e.failure.kind
        }, [
          r("h2", ka, [
            d[3] || (d[3] = r("span", {
              class: "reevit-fail-dot",
              "aria-hidden": "true"
            }, null, -1)),
            le(M(e.failure.title), 1)
          ]),
          r("p", Na, M(e.failure.message), 1),
          t.value.notice ? (c(), C("p", Ra, M(t.value.notice), 1)) : x("", !0),
          u.value ? (c(), C("button", {
            key: 1,
            type: "button",
            class: "reevit-cta",
            "data-reevit": "cta",
            "data-first": "",
            disabled: u.value.busy,
            onClick: m
          }, M(u.value.label), 9, Sa)) : x("", !0),
          l.value ? x("", !0) : (c(), C("button", {
            key: 2,
            type: "button",
            class: "reevit-cta-secondary",
            "data-reevit": "change-number",
            onClick: d[0] || (d[0] = (i) => e.charge.useAnotherNumber())
          }, "Use another number")),
          l.value && !e.canChooseAnother ? (c(), C("button", {
            key: 3,
            type: "button",
            class: "reevit-cta",
            "data-reevit": "cta",
            "data-first": "",
            onClick: d[1] || (d[1] = (i) => o("close"))
          }, "Close")) : x("", !0),
          e.canChooseAnother ? (c(), C("div", Ta, [
            r("button", {
              type: "button",
              class: "reevit-link",
              "data-reevit": "choose-another",
              "data-first": l.value ? "" : void 0,
              onClick: d[2] || (d[2] = (i) => o("chooseAnother"))
            }, "Choose another method", 8, Za)
          ])) : x("", !0)
        ], 8, ba)
      ]),
      _: 1
    }));
  }
}), Fa = ["data-payment-id"], Pa = { class: "reevit-text" }, za = { class: "reevit-mono" }, Ua = { class: "reevit-countdown" }, La = {
  class: "reevit-mono",
  "data-reevit": "countdown",
  role: "timer",
  "aria-label": "Time left"
}, ja = {
  class: "reevit-bar",
  "aria-hidden": "true"
}, Ha = {
  class: "reevit-status",
  "data-reevit": "status",
  role: "status",
  "aria-live": "polite"
}, Ja = ["disabled"], qa = { class: "reevit-links" }, Wa = ["disabled", "aria-disabled"], Ka = /* @__PURE__ */ re({
  __name: "MomoWaitPanel",
  props: {
    charge: {},
    phoneText: {},
    network: {},
    now: { type: Function }
  },
  setup(e) {
    const A = e, n = () => (A.now ?? Date.now)(), o = v(() => A.charge.state), t = ht(
      () => o.value.expiresAt,
      () => o.value.startedAt,
      n
    ), a = v(() => (t.value, o.value.canResendAt ? Math.max(0, Math.ceil((o.value.canResendAt - n()) / 1e3)) : 0)), l = v(() => !o.value.resendClosed && !o.value.resending && a.value === 0), u = v(() => o.value.notice ?? (o.value.attempt?.rerouted ? Nn : "")), m = v(() => A.network && mt[A.network] || "mobile money");
    return (E, d) => (c(), H(he, null, {
      default: ue(() => [
        r("div", {
          class: "reevit-wait",
          "data-reevit": "momo-wait",
          "data-payment-id": o.value.attempt?.id
        }, [
          d[4] || (d[4] = r("span", {
            class: "reevit-spin reevit-spin--lg",
            "aria-hidden": "true"
          }, null, -1)),
          d[5] || (d[5] = r("h2", {
            class: "reevit-panel-title",
            tabindex: "-1",
            "data-reevit": "panel-title"
          }, "Approve on your phone", -1)),
          r("p", Pa, [
            d[3] || (d[3] = le("Check ", -1)),
            r("span", za, M(e.phoneText), 1),
            (c(!0), C($, null, Me([" for a ", m.value, " prompt."], (i) => (c(), C($, { key: i }, [
              le(M(i), 1)
            ], 64))), 128))
          ]),
          r("div", Ua, [
            r("span", La, M(k(gt)(k(t).seconds)), 1),
            r("div", ja, [
              r("i", {
                style: Ee({ transform: `scaleX(${k(t).fraction})` })
              }, null, 4)
            ])
          ]),
          r("p", Ha, M(u.value), 1),
          r("button", {
            type: "button",
            class: "reevit-cta",
            "data-reevit": "cta",
            "data-first": "",
            disabled: o.value.checking,
            onClick: d[0] || (d[0] = (i) => e.charge.check())
          }, "I’ve approved", 8, Ja),
          r("div", qa, [
            o.value.resendClosed ? x("", !0) : (c(), C("button", {
              key: 0,
              type: "button",
              class: "reevit-link",
              "data-reevit": "resend",
              disabled: !l.value,
              "aria-disabled": !l.value,
              onClick: d[1] || (d[1] = (i) => l.value && e.charge.resend())
            }, M(a.value > 0 ? `Resend prompt in ${a.value}s` : "Resend prompt"), 9, Wa)),
            r("button", {
              type: "button",
              class: "reevit-link",
              "data-reevit": "change-number",
              onClick: d[2] || (d[2] = (i) => e.charge.useAnotherNumber())
            }, "Use another number")
          ])
        ], 8, Fa)
      ]),
      _: 1
    }));
  }
}), Oa = ["data-failure"], Xa = {
  class: "reevit-panel-title",
  tabindex: "-1",
  "data-reevit": "panel-title"
}, Va = { class: "reevit-text" }, _a = ["data-payment-id"], $a = { class: "reevit-text" }, er = { class: "reevit-mono" }, Ar = {
  key: 0,
  class: "reevit-links"
}, tr = 4e3, nr = 12e4, or = /* @__PURE__ */ re({
  __name: "MPesaBridge",
  props: {
    paymentId: {},
    amount: {},
    currency: {},
    clientSecret: {},
    publicKey: {},
    apiBaseUrl: {},
    phoneNumber: {},
    reference: {},
    canRetry: { type: Boolean, default: !1 },
    canChangeNumber: { type: Boolean, default: !1 }
  },
  emits: ["success", "error", "retry", "changeNumber"],
  setup(e, { emit: A }) {
    const n = e, o = A, t = {
      declined: {
        title: "Payment not approved",
        message: "The M-Pesa request was declined or cancelled.",
        code: "PAYMENT_DECLINED"
      },
      timeout: {
        title: "No response in time",
        message: "We didn’t get an approval from your phone.",
        code: "PAYMENT_TIMEOUT"
      }
    };
    function a(d) {
      const i = d.replace(/\D/g, "");
      return i.startsWith("254") && i.length === 12 ? `+254 ${i.slice(3, 6)} ${i.slice(6, 9)} ${i.slice(9)}` : d;
    }
    const l = L(null), u = new AbortController();
    iA(async () => {
      const d = new $A({ publicKey: n.publicKey, baseUrl: n.apiBaseUrl }), { paymentId: i, clientSecret: w, amount: g, currency: h } = n, f = await tt({
        check: async () => {
          const z = await (w ? d.confirmPaymentIntent(i, w) : d.confirmPayment(i));
          return lA({ id: i, amount: g, currency: h }, z.data) ? z : {};
        },
        signal: u.signal,
        intervalMs: tr,
        timeoutMs: nr
      });
      if (f.kind === "aborted") return;
      if (f.kind === "succeeded") {
        const z = f.data.provider_ref_id || i;
        o("success", { transactionId: z, reference: n.reference || "", pspReference: z });
        return;
      }
      const Q = f.kind === "timeout" ? "timeout" : "declined";
      l.value = Q, o("error", { code: t[Q].code, message: t[Q].message, recoverable: !0 });
    }), Oe(() => u.abort());
    const m = v(() => a(n.phoneNumber)), E = v(() => l.value ? t[l.value] : null);
    return (d, i) => E.value ? (c(), H(he, { key: 0 }, {
      default: ue(() => [
        r("div", {
          class: "reevit-result",
          "data-reevit": "failure",
          "data-failure": l.value ?? void 0
        }, [
          r("h2", Xa, [
            i[3] || (i[3] = r("span", {
              class: "reevit-fail-dot",
              "aria-hidden": "true"
            }, null, -1)),
            le(M(E.value.title), 1)
          ]),
          r("p", Va, M(E.value.message), 1),
          e.canRetry ? (c(), C("button", {
            key: 0,
            type: "button",
            class: "reevit-cta",
            "data-reevit": "cta",
            "data-first": "",
            onClick: i[0] || (i[0] = (w) => o("retry"))
          }, "Try again")) : x("", !0),
          e.canChangeNumber ? (c(), C("button", {
            key: 1,
            type: "button",
            class: "reevit-cta-secondary",
            onClick: i[1] || (i[1] = (w) => o("changeNumber"))
          }, "Use another number")) : x("", !0)
        ], 8, Oa)
      ]),
      _: 1
    })) : (c(), H(he, { key: 1 }, {
      default: ue(() => [
        r("div", {
          class: "reevit-wait",
          "data-reevit": "mpesa-waiting",
          "data-payment-id": e.paymentId
        }, [
          i[6] || (i[6] = r("span", {
            class: "reevit-spin reevit-spin--lg",
            "aria-hidden": "true"
          }, null, -1)),
          i[7] || (i[7] = r("h2", {
            class: "reevit-panel-title",
            tabindex: "-1",
            "data-reevit": "panel-title"
          }, "Approve on your phone", -1)),
          r("p", $a, [
            i[4] || (i[4] = le("Check ", -1)),
            r("span", er, M(m.value), 1),
            i[5] || (i[5] = le(" for an M-Pesa prompt.", -1))
          ]),
          i[8] || (i[8] = r("p", {
            class: "reevit-status",
            "data-reevit": "status",
            role: "status",
            "aria-live": "polite"
          }, "Waiting for your approval…", -1)),
          e.canChangeNumber ? (c(), C("div", Ar, [
            r("button", {
              type: "button",
              class: "reevit-link",
              "data-reevit": "change-number",
              onClick: i[2] || (i[2] = (w) => o("changeNumber"))
            }, "Use another number")
          ])) : x("", !0)
        ], 8, _a)
      ]),
      _: 1
    }));
  }
}), ar = { class: "reevit-result reevit-result--ok" }, rr = {
  class: "reevit-receipt",
  "data-reevit": "receipt"
}, sr = { class: "reevit-mono" }, ir = { class: "reevit-mono" }, lr = {
  key: 0,
  class: "reevit-note",
  "data-reevit": "note"
}, cr = /* @__PURE__ */ re({
  __name: "ReceiptPanel",
  props: {
    reference: {},
    method: {},
    provider: {},
    merchantName: {},
    orderRef: {},
    amountText: {},
    note: {}
  },
  emits: ["done"],
  setup(e, { emit: A }) {
    const n = e, o = A, t = (m) => m.replace(/[&<>"']/g, (E) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[E]), l = L(((m) => m.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }))(/* @__PURE__ */ new Date())), u = () => {
      if (typeof document > "u" || typeof URL.createObjectURL != "function") return;
      const m = (w, g) => `<tr><td style="color:#6b6a64;padding:6px 24px 6px 0">${t(w)}</td><td style="padding:6px 0">${t(g)}</td></tr>`, E = `<!doctype html><meta charset="utf-8"><title>Receipt ${t(n.orderRef || n.reference)}</title><body style="font:15px/1.5 system-ui;color:#151513;background:#f4f3ee;padding:40px"><h1 style="font-size:20px;margin:0 0 4px">${t(n.merchantName)}</h1><p style="margin:0 0 24px;color:#6b6a64">Payment receipt</p><table>` + (n.orderRef ? m("Order", n.orderRef) : "") + `${m("Amount", n.amountText)}${m("Reference", n.reference)}${m("Method", n.method)}${m("Provider", n.provider)}${m("Date", l.value)}</table><p style="margin-top:24px;color:#6b6a64">Secured by Reevit</p>`, d = document.createElement("a");
      d.href = URL.createObjectURL(new Blob([E], { type: "text/html" })), d.download = `receipt-${n.orderRef || n.reference}.html`, document.body.append(d), d.click(), d.remove();
      const i = d.href;
      setTimeout(() => URL.revokeObjectURL(i), 1e3);
    };
    return (m, E) => (c(), C("div", ar, [
      E[5] || (E[5] = r("svg", {
        class: "reevit-result-icon",
        viewBox: "0 0 44 44",
        "aria-hidden": "true"
      }, [
        r("circle", {
          cx: "22",
          cy: "22",
          r: "19"
        }),
        r("path", {
          class: "reevit-tick",
          d: "M14 22.5l6 6 10-12"
        })
      ], -1)),
      E[6] || (E[6] = r("h2", {
        class: "reevit-panel-title",
        tabindex: "-1",
        "data-reevit": "panel-title"
      }, "Payment received", -1)),
      r("dl", rr, [
        r("div", null, [
          E[1] || (E[1] = r("dt", null, "Reference", -1)),
          r("dd", sr, M(e.reference), 1)
        ]),
        r("div", null, [
          E[2] || (E[2] = r("dt", null, "Method", -1)),
          r("dd", null, M(e.method), 1)
        ]),
        r("div", null, [
          E[3] || (E[3] = r("dt", null, "Provider", -1)),
          r("dd", null, M(e.provider), 1)
        ]),
        r("div", null, [
          E[4] || (E[4] = r("dt", null, "Date", -1)),
          r("dd", ir, M(l.value), 1)
        ])
      ]),
      e.note ? (c(), C("p", lr, M(e.note), 1)) : x("", !0),
      r("button", {
        type: "button",
        class: "reevit-cta",
        "data-reevit": "done",
        "data-first": "",
        onClick: E[0] || (E[0] = (d) => o("done"))
      }, "Done"),
      r("button", {
        type: "button",
        class: "reevit-cta-secondary",
        "data-reevit": "download",
        onClick: u
      }, "Download receipt")
    ]));
  }
}), dr = 4e3, ur = 900 * 1e3, WA = "hubtel.com", mr = /* @__PURE__ */ new Set(["succeeded", "success", "successful", "paid", "completed"]), gr = /* @__PURE__ */ new Set(["failed", "canceled", "cancelled", "expired", "abandoned", "declined"]), hr = /* @__PURE__ */ new Set([401, 403, 404]);
function nA(e, ...A) {
  for (const n of A) {
    const o = e[n];
    if (typeof o == "string" && o.trim())
      return o.trim();
  }
}
function aA(e) {
  if (typeof e != "string" || !e.trim())
    return null;
  try {
    const A = new URL(e.trim());
    return A.protocol === "https:" ? A : null;
  } catch {
    return null;
  }
}
function pt(e) {
  const A = e.toLowerCase();
  return A === WA || A.endsWith(`.${WA}`);
}
function Br(e) {
  const A = aA(e);
  return A !== null && pt(A.hostname);
}
function Er(e, A) {
  const n = e && typeof e == "object" ? e : {}, o = nA(n, "checkoutUrl", "checkout_url");
  if (aA(o)) {
    const a = nA(n, "checkoutDirectUrl", "checkout_direct_url");
    return {
      checkoutUrl: o,
      checkoutDirectUrl: aA(a) ? a : void 0,
      checkoutId: nA(n, "checkoutId", "checkout_id"),
      status: nA(n, "status")
    };
  }
  const t = aA(A);
  return t && pt(t.hostname) ? { checkoutUrl: A.trim() } : null;
}
function KA(e) {
  const A = (e || "").toLowerCase().trim();
  return mr.has(A) ? "succeeded" : gr.has(A) ? "failed" : "pending";
}
function wr() {
  try {
    return process.env.NODE_ENV === "production";
  } catch {
    return !1;
  }
}
let OA = !1;
function fr() {
  OA || typeof console > "u" || wr() || (OA = !0, console.warn(
    "[Reevit] The Hubtel `basicAuth` option is deprecated and ignored. Hubtel checkout now opens the hosted checkout URL created by the Reevit API, so Hubtel credentials never need to reach the browser. Remove `basicAuth` from your code, and rotate the Hubtel API keys it contained."
  ));
}
const Cr = "data-reevit-hubtel-checkout";
function ze(e, A) {
  for (const [n, o] of Object.entries(A))
    e.style.setProperty(n, o);
}
function Dt(e, A, n) {
  const o = document.activeElement, t = document.createElement("div");
  t.setAttribute(Cr, ""), t.setAttribute("role", "dialog"), t.setAttribute("aria-modal", "true"), t.setAttribute("aria-label", "Hubtel checkout"), ze(t, {
    position: "fixed",
    inset: "0",
    "z-index": "2147483000",
    display: "flex",
    "align-items": "center",
    "justify-content": "center",
    padding: "min(24px, 4vw)",
    background: "rgba(0, 0, 0, 0.5)"
  });
  const a = document.createElement("div");
  ze(a, {
    display: "flex",
    "flex-direction": "column",
    width: "min(480px, 100%)",
    height: "min(720px, 100%)",
    background: "#fff",
    "border-radius": "12px",
    overflow: "hidden",
    "box-shadow": "0 16px 48px rgba(0, 0, 0, 0.2)"
  });
  const l = document.createElement("div");
  ze(l, {
    display: "flex",
    "align-items": "center",
    "justify-content": "space-between",
    padding: "8px 8px 8px 16px",
    "border-bottom": "1px solid rgba(0, 0, 0, 0.08)",
    font: "13px/1.4 system-ui, -apple-system, sans-serif",
    color: "#555"
  });
  const u = document.createElement("a");
  u.href = A, u.target = "_blank", u.rel = "noopener noreferrer", u.textContent = "Open in a new tab", ze(u, { color: "inherit", "text-decoration": "underline" });
  const m = document.createElement("button");
  m.type = "button", m.setAttribute("aria-label", "Close Hubtel checkout"), m.textContent = "×", ze(m, {
    width: "32px",
    height: "32px",
    border: "0",
    background: "transparent",
    color: "#333",
    "font-size": "22px",
    "line-height": "1",
    cursor: "pointer"
  });
  const E = document.createElement("iframe");
  E.src = e, E.title = "Hubtel checkout", E.setAttribute("allow", "payment"), ze(E, { flex: "1", width: "100%", border: "0", background: "#fff" }), l.append(u, m), a.append(l, E), t.append(a);
  const d = (w) => {
    w.key === "Escape" && (w.stopPropagation(), n());
  };
  m.addEventListener("click", n), t.addEventListener("click", (w) => {
    w.target === t && n();
  }), document.addEventListener("keydown", d, !0), document.body.appendChild(t), m.focus();
  let i = !1;
  return {
    close: () => {
      i || (i = !0, document.removeEventListener("keydown", d, !0), t.remove(), o?.focus?.());
    }
  };
}
function Qr(e) {
  const A = e.pollIntervalMs ?? dr, n = e.timeoutMs ?? ur;
  let o = !1, t = null, a = null, l = null, u = null;
  const m = () => {
    o = !0, a && clearTimeout(a), l && clearTimeout(l), typeof window < "u" && window.removeEventListener("message", f), t?.close(), t = null;
  }, E = (F) => {
    o || (m(), F());
  }, d = (F, N) => E(() => e.onSuccess({ status: F, checkoutId: N })), i = (F) => E(() => e.onError(F));
  let w;
  const g = () => u || (u = (async () => {
    try {
      const { status: F, error: N } = await e.checkStatus();
      if (o) return "pending";
      if (N) {
        const b = Number(N.details?.httpStatus);
        return hr.has(b) && i({
          code: N.code || "HUBTEL_STATUS_UNAVAILABLE",
          message: N.message || "We could not check this payment. Please start again.",
          recoverable: !0
        }), "pending";
      }
      const I = KA(F);
      return I === "succeeded" ? d(F, w) : I === "failed" && i({ code: "PAYMENT_FAILED", message: "The payment was not completed.", recoverable: !0 }), I;
    } catch {
      return "pending";
    } finally {
      u = null;
    }
  })(), u), h = () => {
    o || (a = setTimeout(async () => {
      await g(), h();
    }, A));
  };
  function f(F) {
    Br(F.origin) && g();
  }
  const Q = async () => {
    if (o) return;
    t?.close(), t = null, await g() === "pending" && E(() => e.onClose());
  };
  return (async () => {
    let F;
    try {
      F = await e.createSession();
    } catch {
      F = {};
    }
    if (o) return;
    const N = Er(F.data, e.clientSecret);
    if (!N) {
      i({
        code: F.error?.code || "HUBTEL_CHECKOUT_UNAVAILABLE",
        message: F.error?.message || "Hubtel checkout is not available for this payment.",
        recoverable: !0
      });
      return;
    }
    w = N.checkoutId;
    const I = KA(N.status);
    if (!(I === "succeeded" && (await g(), o))) {
      if (I === "failed") {
        i({ code: "PAYMENT_FAILED", message: "The payment was not completed.", recoverable: !0 });
        return;
      }
      t = Dt(N.checkoutDirectUrl || N.checkoutUrl, N.checkoutUrl, () => {
        Q();
      }), window.addEventListener("message", f), l = setTimeout(() => {
        i({
          code: "PAYMENT_TIMEOUT",
          message: "We did not receive a confirmation from Hubtel. If you were charged, the merchant will be notified.",
          recoverable: !0
        });
      }, n), h(), e.onOpen?.(N);
    }
  })(), { cancel: m };
}
function vr(e, A) {
  let n = null;
  return n = Dt(e, e, () => {
    n?.close(), n = null, A?.();
  }), {
    cancel: () => {
      n?.close(), n = null;
    }
  };
}
const XA = /* @__PURE__ */ new Map();
function cA(e, A) {
  if (typeof document > "u")
    return Promise.reject(
      new Error("Reevit: payment provider scripts can only be loaded in a browser environment")
    );
  const n = XA.get(A);
  if (n) return n;
  const o = new Promise((t, a) => {
    if (document.getElementById(A)) {
      t();
      return;
    }
    const l = document.createElement("script");
    l.id = A, l.src = e, l.async = !0, l.onload = () => t(), l.onerror = () => a(new Error(`Failed to load ${A} script`)), document.head.appendChild(l);
  });
  return XA.set(A, o), o;
}
function Ir() {
  return cA("https://js.paystack.co/v2/inline.js", "paystack-script");
}
function ms() {
  return Promise.resolve();
}
function pr() {
  return cA("https://checkout.flutterwave.com/v3.js", "flutterwave-script");
}
function Dr() {
  return cA("https://js.stripe.com/v3/", "stripe-script");
}
function Mr() {
  return cA("https://sdk.monnify.com/plugin/monnify.js", "monnify-script");
}
async function Gr(e) {
  if (await Ir(), !window.PaystackPop)
    throw new Error("Paystack script not loaded");
  const A = {
    onSuccess: e.onSuccess,
    onCancel: e.onClose,
    onError: (o) => {
      e.onError ? e.onError(o) : e.onClose();
    }
  }, n = new window.PaystackPop();
  if (e.accessCode) {
    n.resumeTransaction(e.accessCode, A);
    return;
  }
  n.newTransaction({
    key: e.key,
    email: e.email,
    phone: e.phone,
    amount: e.amount,
    currency: e.currency,
    reference: e.ref,
    metadata: e.metadata,
    channels: e.channels,
    ...A
  });
}
async function Yr(e) {
  if (e.basicAuth && fr(), e.paymentId) {
    const n = e.paymentId, o = e.amount;
    if (o === void 0 || !Number.isSafeInteger(o) || o <= 0) {
      const a = { code: "INVALID_AMOUNT", message: "Supply the expected payment amount in minor units.", recoverable: !1 };
      return e.onError ? e.onError(a) : e.onClose?.(), { cancel: () => {
      } };
    }
    const t = sn({ publicKey: e.publicKey || "", baseUrl: e.apiBaseUrl });
    return Qr({
      clientSecret: e.clientSecret,
      createSession: async () => e.checkoutUrl ? { data: { checkoutUrl: e.checkoutUrl } } : t.createHubtelSession(n, e.clientSecret),
      checkStatus: async () => {
        const { data: a, error: l } = e.clientSecret ? await t.confirmPaymentIntent(n, e.clientSecret) : await t.confirmPayment(n);
        return { status: lA({ id: n, amount: o, currency: e.currency ?? "GHS" }, a) && typeof a?.status == "string" ? a.status : void 0, error: l };
      },
      onOpen: () => e.onOpen?.(),
      onSuccess: ({ status: a, checkoutId: l }) => e.onSuccess({
        paymentId: n,
        reference: e.clientReference || n,
        pspReference: l || n,
        status: a,
        psp: "hubtel"
      }),
      onError: (a) => e.onError ? e.onError(a) : e.onClose(),
      onClose: () => e.onClose()
    });
  }
  if (e.checkoutUrl)
    return vr(e.checkoutUrl, e.onClose);
  const A = {
    code: "HUBTEL_CHECKOUT_URL_REQUIRED",
    message: "openHubtelPopup needs a paymentId (and clientSecret) or a Hubtel checkoutUrl.",
    recoverable: !1
  };
  return e.onError ? e.onError(A) : e.onClose(), { cancel: () => {
  } };
}
function yr(e, A) {
  const n = e?.providerRefId?.trim();
  return n && n.startsWith("pf_") ? n : e?.reference || A || e?.id || `flw_${Date.now()}_${Math.random().toString(36).slice(2)}`;
}
async function br(e) {
  if (await pr(), !window.FlutterwaveCheckout)
    throw new Error("Flutterwave script not loaded");
  window.FlutterwaveCheckout({
    public_key: e.public_key,
    tx_ref: e.tx_ref,
    amount: e.amount,
    currency: e.currency,
    customer: e.customer,
    payment_options: e.payment_options,
    customizations: e.customizations,
    meta: e.meta,
    // Flutterwave prefers redirect_url over callback, so send it only when asked.
    ...e.redirect_url ? { redirect_url: e.redirect_url } : {},
    callback: e.callback,
    onclose: e.onclose
  });
}
async function Mt(e) {
  if (await Dr(), !window.Stripe)
    throw new Error("Stripe.js not loaded");
  return window.Stripe(e);
}
async function gs(e) {
  const n = await (await Mt(e.publishableKey)).confirmPayment({
    elements: e.elements,
    clientSecret: e.clientSecret,
    redirect: "if_required"
  });
  n.error ? e.onError({ message: n.error.message || "Payment failed" }) : n.paymentIntent && e.onSuccess({
    paymentIntentId: n.paymentIntent.id,
    status: n.paymentIntent.status
  });
}
async function kr(e) {
  if (await Mr(), !window.MonnifySDK)
    throw new Error("Monnify SDK not loaded");
  window.MonnifySDK.initialize({
    amount: e.amount,
    currency: e.currency,
    reference: e.reference,
    customerName: e.customerName,
    customerEmail: e.customerEmail,
    customerMobileNumber: e.customerPhone,
    apiKey: e.apiKey,
    contractCode: e.contractCode,
    paymentDescription: e.paymentDescription || "Payment",
    isTestMode: e.isTestMode ?? !1,
    metadata: e.metadata,
    onComplete: (A) => {
      A.status === "SUCCESS" ? e.onSuccess({
        transactionReference: A.transactionReference,
        paymentReference: A.paymentReference,
        ...A
      }) : e.onError?.({ message: A.message || "Payment failed" });
    },
    onClose: e.onClose
  });
}
const Nr = {
  class: "reevit-stripe-bridge",
  "data-reevit": "stripe"
}, Rr = {
  key: 1,
  class: "reevit-error",
  role: "alert"
}, Sr = ["disabled"], Tr = /* @__PURE__ */ re({
  __name: "StripeBridge",
  props: {
    publishableKey: {},
    clientSecret: {},
    amount: {},
    currency: {},
    appearance: {},
    dark: { type: Boolean, default: !1 }
  },
  emits: ["success", "error", "ready"],
  setup(e, { emit: A }) {
    const n = e, o = A, t = (h) => {
      const f = h ? "#f4f3ee" : "#151513", Q = h ? "#1a1a18" : "#f4f3ee", z = h ? "rgba(244, 243, 238, 0.14)" : "#d3d0c6", F = h ? "rgba(244, 243, 238, 0.32)" : "#a8a69b", N = h ? "rgba(244, 243, 238, 0.04)" : "rgba(255, 255, 255, 0.6)";
      return {
        theme: h ? "night" : "flat",
        variables: {
          colorPrimary: f,
          colorBackground: Q,
          colorText: f,
          colorTextSecondary: h ? "#a3a29c" : "#6b6a64",
          colorTextPlaceholder: h ? "#6f6e69" : "#9a988f",
          colorDanger: "#ef4444",
          fontFamily: "Inter, -apple-system, BlinkMacSystemFont, system-ui, sans-serif",
          fontSizeBase: "16px",
          fontSizeSm: "13px",
          fontWeightNormal: "400",
          fontWeightMedium: "500",
          fontWeightBold: "600",
          borderRadius: "12px",
          spacingUnit: "4px",
          spacingGridRow: "16px",
          spacingGridColumn: "12px"
        },
        rules: {
          ".Input": {
            border: `1px solid ${z}`,
            boxShadow: "none",
            padding: "14px",
            height: "48px",
            fontSize: "16px",
            backgroundColor: N
          },
          ".Input:hover": { border: `1px solid ${F}` },
          ".Input:focus": {
            border: `1px solid ${f}`,
            boxShadow: `0 0 0 1px ${f}`,
            backgroundColor: N
          },
          ".Input--invalid": {
            border: "1px solid #ef4444",
            boxShadow: "0 0 0 1px #ef4444"
          },
          ".Label": {
            fontSize: "13px",
            fontWeight: "500",
            marginBottom: "7px",
            color: h ? "#d9d7cf" : "#3a3935"
          },
          ".Tab": {
            border: `1px solid ${z}`,
            backgroundColor: N,
            boxShadow: "none"
          },
          ".Tab:hover": { border: `1px solid ${F}` },
          ".Tab--selected": {
            border: `1px solid ${f}`,
            boxShadow: `0 0 0 1px ${f}`,
            backgroundColor: N
          },
          ".Block": {
            border: `1px solid ${z}`,
            backgroundColor: N,
            boxShadow: "none"
          },
          ".CheckboxInput": { border: `1px solid ${z}` },
          ".CheckboxInput--checked": { backgroundColor: f, borderColor: f }
        }
      };
    }, a = L(!0), l = L(!1), u = L(null), m = L(null);
    let E = null, d = null, i = null, w = !0;
    iA(async () => {
      try {
        if (E = await Mt(n.publishableKey), !w) return;
        d = E.elements({
          clientSecret: n.clientSecret,
          appearance: n.appearance || t(n.dark)
        }), i = d.create("payment"), m.value && i.mount(m.value), i.on("ready", () => {
          w && (a.value = !1, o("ready"));
        }), i.on("change", (h) => {
          u.value = h.error ? h.error.message : null;
        });
      } catch (h) {
        if (!w) return;
        const f = h instanceof Error ? h.message : "Failed to initialize Stripe";
        u.value = f, a.value = !1, o("error", { code: "STRIPE_INIT_ERROR", message: f });
      }
    }), Oe(() => {
      w = !1, i?.destroy();
    });
    const g = async () => {
      if (!E || !d) {
        o("error", { code: "NOT_INITIALIZED", message: "Stripe not initialized" });
        return;
      }
      l.value = !0, u.value = null;
      try {
        const { error: h } = await d.submit();
        if (h) {
          u.value = h.message, o("error", { code: h.code || "VALIDATION_ERROR", message: h.message });
          return;
        }
        const { error: f, paymentIntent: Q } = await E.confirmPayment({
          elements: d,
          redirect: "if_required"
        });
        f ? (u.value = f.message, o("error", { code: f.code || "PAYMENT_ERROR", message: f.message })) : Q && o("success", { paymentIntentId: Q.id, status: Q.status });
      } catch (h) {
        const f = h instanceof Error ? h.message : "Payment failed";
        u.value = f, o("error", { code: "UNKNOWN_ERROR", message: f });
      } finally {
        l.value = !1;
      }
    };
    return (h, f) => (c(), H(he, { dark: e.dark }, {
      default: ue(() => [
        r("div", Nr, [
          a.value ? (c(), H(Re, {
            key: 0,
            variant: "line",
            title: "Opening Stripe…"
          })) : x("", !0),
          r("div", {
            ref_key: "container",
            ref: m,
            class: "reevit-stripe-element",
            style: Ee({ display: a.value ? "none" : "block" })
          }, null, 4),
          u.value && !a.value ? (c(), C("p", Rr, M(u.value), 1)) : x("", !0),
          a.value ? x("", !0) : (c(), C("button", {
            key: 2,
            type: "button",
            class: "reevit-cta",
            "data-reevit": "cta",
            disabled: a.value || l.value,
            onClick: g
          }, [
            l.value ? (c(), C($, { key: 0 }, [
              f[0] || (f[0] = r("span", {
                class: "reevit-spin",
                "aria-hidden": "true"
              }, null, -1)),
              f[1] || (f[1] = r("span", null, "Processing…", -1))
            ], 64)) : (c(), C($, { key: 1 }, [
              le("Pay " + M(k(QA)(e.amount, e.currency)), 1)
            ], 64))
          ], 8, Sr))
        ])
      ]),
      _: 1
    }, 8, ["dark"]));
  }
}), Gt = "data:image/png;base64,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", Yt = "data:image/png;base64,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", yt = "data:image/png;base64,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", Zr = "data:image/png;base64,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", bt = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAyAAAAMOCAYAAADm1mIuAAAACXBIWXMAAJnKAACZygHjkaQiAAAgAElEQVR4nO3deZSnV1ng8ScrESKrigqKqBxwUEZFEQUVUFTUUZkRjxsuqCAugEcd3BgzKrKIgo4joriA4BIX3E7GGPVN3VvdAW2UpVU8CkGUHZNOuuvearK8c6oSHRMYSdJdv+f9/e7ne879N+fUcz/1e98n3dUVsdSm+ezYPvHxsd2+Kkp/RpT2+1H7K6O210fp74rSTkbts2MGDDDAAAMMMMAAA6fPQDsRpb8tSvuHqP1I1Pa7Ufszo/Svj7LzKXHxfIfs12Sdzqade8ZW/8ao/Tejtit9mPgwYYABBhhggAEGGFiUgRv+J/ilUdvTYqt9Wlw4n2UhWLeOzudGbY+J2i6J0q5PR+WYAQMMMMAAAwwwwMAtN/DWqO0n9//mjhbe4WN3jdqfHrW/wze5b3IGGGCAAQYYYICBtTdQ+p9HaV/tT0WW1jSfH7U91V+xWsA3iWMGDDDAAAMMMMDAARhob4i6++S4aL5d9qv32M3zGfs/31H6v4Duw44BBhhggAEGGGBg4w3s/SD71u4XZL+Gj1ntH7n/Mx7ZCBwzYIABBhhggAEGGFi5gfYHcajdK/uVfJxK//Yorflm983OAAMMMMAAAwwwMK6Bdjxqf0L2q/lmd3h+v6jtl/Iv2zEDBhhggAEGGGCAgYUYKP2345L5Ttmv6pvX4f7RUdpr0y/YMQMGGGCAAQYYYICBpRko7XVx6cmPy35l35zqyftH6W9Ov1jHDBhggAEGGGCAAQaW/VeyHpn96r7+Hdr55Cj9XfkX6pgBAwwwwAADDDDAwNINtN39X8it21hpn3njJreAy3TMgAEGGGCAAQYYYGAdDLRro/Svt4Pclr92VduV+RfomAEDDDDAAAMMMMDAmhko7Tp/EnJrOrxzj6j9TekX55gBAwwwwAADDDDAwLoaKO2knwm5Jb18vmOUdjT9whwzYIABBhhggAEGGFh3A6Vd5V/Hep9/9ar/SvpFOWbAAAMMMMAAAwwwsCkGSvv7/f/Jr/e6fHxD+gU5ZsAAAwwwwAADDDCwaQZK/w37x827dPdjorYT6ZfjmAEDDDDAAAMMMMDAJhrY7t9sCfnX5vmMqH0r/VIcM2CAAQYYYIABBhjYVAOl7cTUP8IScsNfvXpc+oU4ZsAAAwwwwAADDDCw+QZeZgGpx+4Stb9jAZfhmAEDDDDAAAMMMMDA5hvY3v2isZeQ2n4y/RIcM2CAAQYYYIABBhgYxkC7PI7O58aQXXb87lFay78ExwwYYIABBhhggAEGBjKw1b8xhqz2Z6cP3zEDBhhggAEGGGCAgdEMlP7GODKfE0N1+Nhdo7Sr04fvmAEDDDDAAAMMMMDAiAa2+tfFUNX2nelDd8yAAQYYYIABBhhgYFQDpb0qhqq2V6cP3TEDBhhggAEGGGCAgZENbJ/4+BiirROfmD5sxwwYYIABBhhggAEGRjdQ+nNjiPzTu/nYHDNggAEGGGCAAQYYqP0dY/ww+t6/PQw88AwwwAADDDDAAAMM5Bso7TNjo9vuH5U+ZMcMGGCAAQYYYIABBhiYb/xrWD8UG13tj3fZvuEZYIABBhhggAEGGFiIgdIPx0ZX+q+nD9kxAwYYYIABBhhggAEG5htm0K6JS+Y7xcZW2+tdtm94BhhggAEGGGCAAQYWZeBhsZFN83lR27ULGLBjBgwwwAADDDDAAAMM1BtnsN2/OTaycvIBoIPOAAMMMMAAAwwwwMDCDJT2vNjIavuy9OE6ZsAAAwwwwAADDDDAwHzTGbQ/io2stu902b7hGWCAAQYYYIABBhhYmoH2N7GR1X5B/nAdM2CAAQYYYIABBhhgIG7yV7D6P8dGVvuPww47AwwwwAADDDDAAAMLM1DaVbGR1fbz6cN1zIABBhhggAEGGGCAgflmC8h1Mc9nxsZV+ktctm94BhhggAEGGGCAAQYWaODi+Q6xcZX+0vTBOmbAAAMMMMAAAwwwwMD8HjOY5vNj47KA+Gb3zc4AAwwwwAADDDCwTAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTBaQ/EtwzIABBhhggAEGGGBgFAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTBaQ/EtwzIABBhhggAEGGGBgFAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTBaQ/EtwzIABBhhggAEGGGBgFAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTBaQ/EtwzIABBhhggAEGGGBgFAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTBaQ/EtwzIABBhhggAEGGGBgFAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTJu5gLwkfbCOGTDAAAMMMMAAAwwwML+XBeS82Lhqe4HL9g3PAAMMMMAAAwwwwMDCDJT+rtjISn9O+nAdM2CAAQYYYIABBhhgYL7ZDI7ERlbaD7ps3/AMMMAAAwwwwAADDCzMQOm/HRtZ3XlK+nAdM2CAAQYYYIABBhhgYL7ZDH4iNrK682iX7RueAQYYYIABBhhggIGlGWhfExvZod375Q/XMQMGGGCAAQYYYIABBuLfz2DvPX0jOzKfE6W9G3jgGWCAAQYYYIABBhhYioF2LOb5zNjYavub/CE7ZsAAAwwwwAADDDDAQNywgPxpbHS1/RLssDPAAAMMMMAAAwwwsBQD7XtjoyvtsflDdsyAAQYYYIABBhhggIHYm8Ghkx8bG932zofCDjsDDDDAAAMMMMAAAwswUPobY4j8HEg+NscMGGCAAQYYYIABBmr7qRii2n8EeOAZYIABBhhggAEGGEg2sLXzoBiiS3fvE6VdD5wPHQYYYIABBhhggAEGsgy0V8dQlX4YNh84DDDAAAMMMMAAAwykGfjWGKraHw+bDxwGGGCAAQYYYIABBhIMlLYT05V3jqE6Mt8+Sn87cD50GGCAAQYYYIABBhhYuYEfjyHb+6UnvuF8wzHAAAMMMMAAAwwwsEIDre//aowhe/l8x6j9CuB86DDAAAMMMMAAAwwwsKq/ftWfE0NX29Ng84HDAAMMMMAAAwwwwMBKfvbjqjh0/INi6A7P7xe1vR44HzoMMMAAAwwwwAADDBz0ArL7pOzX/2VU+ufB5gOHAQYYYIABBhhggIED/dmPV8c0n5396r+cSvs94HzoMMAAAwwwwAADDDBwIH/16rrYbp+a/cq/rC47fveo/a3A+dBhgAEGGGCAAQYYYOB0LyD9Gdmv+8v9q1ilXQ+cDx0GGGCAAQYYYIABBk6bgVfEkfmc7Ff95Vb6j8HmA4cBBhhggAEGGGCAgdNi4IqY+kdkv+Ivu73trLQ/A86HDgMMMMAAAwwwwAADp/RD59dE3X1U9uv9+vyCwtJeBZwPHQYYYIABBhhggAEGbvPPfXxL9mv9erX36+FL/0fgfOgwwAADDDDAAAMMMHCrDVyQ/Tq/npXd/xS1vwU4HzoMMMAAAwwwwAADDNziv3r1kzHPZ2S/yq9vez80U9o/AOdDhwEGGGCAAQYYYICB92ngmdmv75vR1okPidpeA5wPHQYYYIABBhhggAEG3tvPe7Tro7bvyn5t36wOH7trlHYRcD50GGCAAQYYYIABBhi4yfJxdZSdL81+Xd/M9v4uW21P3f9V8r7xfOMxwAADDDDAAAMMjG6gtNdFPXn/7Nf0zW979/P9cPoCwDtmwAADDDDAAAMMJC4f/UUxzednv5qP0yXznfZ/wt+fhvjg88HHAAMMMMAAAwwMZaC9Ibb652a/jo9b7Q+L2v46H4JjBgwwwAADDDDAAAMHunj0/X/l6sh8++xXcM3zmVHbY6K2v4PeBx8DDDDAAAMMMMDARhko7WTU9oI4vHMPL/5La5rPjtofF7W/Mh2KYwYMMMAAAwwwwAADp2bgnVH6c2OrfVj2a7ZuSXXngVHa86O2Y775ffMzwAADDDDAAAMMrIeBds3+r57Y+2d1j87nevFfxy6cz9pfRmq/IGo/csMvacmG5ZgBAwwwwAADDDDAwL8tHa/f/ytW+z9ScOwu2a/POt29fL5j1J0Hx1b/xv0/0qr9N6O2S6L0P7/h31HeB+CYAQMMMMAAAwwwwMDpMVDaa6P0w1HaxVH7hVH6c254F20P2f9l25IkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSdq0XnHV3eLQzidHbV8WtX1P1P7jUdsLovSXRu2/FbVd4pgBAwwwwAADDDDAwHgG+m9F6b8cpf101P7MqDtPibr7qNjq9455PjP7NX49muczop78z1H7t0Xtvxq1vylqnx0zYIABBhhggAEGGGCg3/IZlLYTtb88an96bPeHx0Xz7bJf9ZdVOfmAKP0ZUdvlYPlwYYABBhhggAEGGGCgn+YZtBNR+8ui7v6XmOazY8j2vvDt9lVR26sB8yHDAAMMMMAAAwwwwEBfzQxKf3OU/qMx7dwzhujofG7U/oSo7fWQ+aBhgAEGGGCAAQYYYKAnzaD1qO0nYzrxwbGxbbdPjdKOQuaDhgEGGGCAAQYYYICBvqSfF3lmHJlvHxvT3hez/5P57dr0ATtmwAADDDDAAAMMMMDAe/sTkTdE7Z8da9+lu/eJ2v7OJftGZ4ABBhhggAEGGGBg4QZKuz5q+7m4eL5DrGW1PTRqf0f6IB0zYIABBhhggAEGGGBgvuUz2P+Hoj4y1qrSvz5Ke7eL9s3OAAMMMMAAAwwwwMAaGij9XVH6Z8VaVNtjorTr0ofmmAEDDDDAAAMMMMAAA/Ntn0G7Jkr7ilh0e79psbZdF+2bnQEGGGCAAQYYYICBTTDQro3aviYWWd15YJR2df6QHDNggAEGGGCAAQYYYCBO5xJS2mNjUR3uHx2lvw100BlggAEGGGCAAQYY2NQ/Cdl9VCyi7Z0Pjdouzx+KYwYMMMAAAwwwwAADDMTBzeCK/V+zkdo0nx+1vQZ00BlggAEGGGCAAQYYGMBAaX8bl8x3yltASn9R+hAcM2CAAQYYYIABBhhgYF7dEtJflLN8bPVvdNG+2RlggAEGGGCAAQYYGNHAzqNXu3zUk/eP0lr+F+6YAQMMMMAAAwwwwAADsfoZvCUOH7vrapaPeT4jat8GHXQGGGCAAQYYYIABBgY2UNrzV7OAlP5N6V+sYwYMMMAAAwwwwAADDMy5M2jXxKHd+x3s8vGKq+4Wtb/TZWdftmMGDDDAAAMMMMAAAz1/BqX/+sEuIKU9L/2LdMyAAQYYYIABBhhggIF5ETMo7frYPvHxB7N8XHb87lHaTvoX6ZgBAwwwwAADDDDAAAPzYmZQ2i8czAJS+o+lf3GOGTDAAAMMMMAAAwwwMC9qBnv/Ou5p/xex9n/2o51I/+IcM2CAAQYYYIABBhhgYF7eDHaffHoXkL3/YPoX5ZgBAwwwwAADDDDAAAOxyBm0V5/eBaT0v8r/ohwzYIABBhhggAEGGGAgljqDqX/E6Vk+Lj3xCelfjGMGDDDAAAMMMMAAAwzMi55B6U88PQtI6c9N/2IcM2CAAQYYYIABBhhgYF72DNofnqYFpL0u/4txzIABBhhggAEGGGCAgVj0DNqJuHA+69SWj2nnnvlfiGMGDDDAAAMMMMAAAwzEOsxge/e+p7aA1P649C/CMQMGGGCAAQYYYIABBub1mEH7slNbQEp/Sf4X4ZgBAwwwwAADDDDAAAOxHjN4+in+CUj76wV8EY4ZMMAAAwwwwAADDDBQ12IGv3Xbl49pPjtKO7mAL8IxAwYYYIABBhhggAEG6lrMYOu2LyB7P0CS/wU4ZsAAAwwwwAADDDDAQF2XGbS/vu0LSNn5kvwvwDEDBhhggAEGGGCAAQZiXWZQ+ttPYQHZfVL6F+CYAQMMMMAAAwwwwAAD8/rMoO3e9gWkth/I/wIcM2CAAQYYYIABBhhgINZmBu3EKSwg/Vn5X4BjBgwwwAADDDDAAAMMxPrM4IpT+ROQn1nAF+CYAQMMMMAAAwwwwAADdU1mUPrbTuVPQF6c/gU4ZsAAAwwwwAADDDDAwLxGM3jTbV9ASn/pAr4AxwwYYIABBhhggAEGGKhrMoPS/9ECkn0JjhkwwAADDDDAAAMMjGKgWEDyL8ExAwYYYIABBhhggIFRDBQLSP4lOGbAAAMMMMAAAwwwMIqBYgHJvwTHDBhggAEGGGCAAQZGMVAsIPmX4JgBAwwwwAADDDDAwCgGigUk/xIcM2CAAQYYYIABBhgYxUCxgORfgmMGDDDAAAMMMMAAA6MYKBaQ/EtwzIABBhhggAEGGGBgFAPFApJ/CY4ZMMAAAwwwwAADDIxioFhA8i/BMQMGGGCAAQYYYICBUQwUC0j+JThmwAADDDDAAAMMMDCKgWIByb8ExwwYYIABBhhggAEGRjFQLCD5l+CYAQMMMMAAAwwwwMAoBooFJP8SHDNggAEGGGCAAQYYGMVAsYDkX4JjBgwwwAADDDDAAAOjGCgWkPxLcMyAAQYYYIABBhhgYBQDxQKSfwmOGTDAAAMMMMAAAwyMYqBYQPIvwTEDBhhggAEGGGCAgVEMFAtI/iU4ZsAAAwwwwAADDDAwioFiAcm/BMcMGGCAAQYYYIABBkYxUCwg+ZfgmAEDDDDAAAMMMMDAKAaKBST/EhwzYIABBhhggAEGGBjFQLGA5F+CYwYMMMAAAwwwwAADoxgoFpD8S3DMgAEGGGCAAQYYYGAUA8UCkn8JjhkwwAADDDDAAAMMjGKgWEDyL8ExAwYYYIABBhhggIFRDBQLSP4lOGbAAAMMMMAAAwwwMIqBYgHJvwTHDBhggAEGGGCAAQZGMVAsIPmX4JgBAwwwwAADDDDAwCgGigUk/xIcM2CAAQYYYIABBhgYxUCxgORfgmMGDDDAAAMMMMAAA6MYKBaQ/EtwzIABBhhggAEGGGBgFAPFApJ/CY4ZMMAAAwwwwAADDIxioFhA8i/BMQMGGGCAAQYYYICBUQwUC0j+JThmwAADDDDAAAMMMDCKgWIByb8ExwwYYIABBhhggAEGRjFQLCD5l+CYAQMMMMAAAwwwwMAoBooFJP8SHDNggAEGGGCAAQYYGMVAsYDkX4JjBgwwwAADDDDAAAOjGCgWkPxLcMyAAQYYYIABBhhgYBQDxQKSfwmOGTDAAAMMMMAAAwyMYqBYQPIvwTEDBhhggAEGGGCAgVEMFAtI/iU4ZsAAAwwwwAADDDAwioFiAcm/BMcMGGCAAQYYYIABBkYxUCwg+ZfgmAEDDDDAAAMMMMDAKAaKBST/EhwzYIABBhhggAEGGBjFQLGA5F+CYwYMMMAAAwwwwAADoxgoFpD8S3DMgAEGGGCAAQYYYGAUA8UCkn8JjhkwwAADDDDAAAMMjGKgWEDyL8ExAwYYYIABBhhggIFRDBQLSP4lOGbAAAMMMMAAAwwwMIqBYgHJvwTHDBhggAEGGGCAAQZGMVAsIPmX4JgBAwwwwAADDDDAwCgGigUk/xIcM2CAAQYYYIABBhgYxUCxgORfgmMGDDDAAAMMMMAAA6MYKBaQ/EtwzIABBhhggAEGGGBgFAPFApJ/CY4ZMMAAAwwwwAADDIxioFhA8i/BMQMGGGCAAQYYYICBUQwUC0j+JThmwAADDDDAAAMMMDCKgWIByb8ExwwYYIABBhhggAEGRjFQLCD5l+CYAQMMMMAAAwwwwMAoBooFJP8SHDNggAEGGGCAAQYYGMVAsYDkX4JjBgwwwAADDDDAAAOjGCgWkPxLcMyAAQYYYIABBhhgYBQDxQKSfwmOGTDAAAMMMMAAAwyMYqBYQPIvwTEDBhhggAEGGGCAgVEMFAtI/iU4ZsAAAwwwwAADDDAwioFiAcm/BMcMGGCAAQYYYIABBkYxUCwg+ZfgmAEDDDDAAAMMMMDAKAaKBST/EhwzYIABBhhggAEGGBjFQLGA5F+CYwYMMMAAAwwwwAADoxgoFpD8S3DMgAEGGGCAAQYYYGAUA8UCkn8JjhkwwAADDDDAAAMMjGKgnNIC0n4h/QtwzIABBhhggAEGGGCAgXltZlDa605lAXle+hfgmAEDDDDAAAMMMMAAA/MazeDIKSwg/YcW8AU4ZsAAAwwwwAADDDDAQF2TGZQ23fYFZKt9d/oX4JgBAwwwwAADDDDAAAPz+syg/cEp/AlI++r8L8AxAwYYYIABBhhggAEGYl1mUNoLb/sCsr3zSelfgGMGDDDAAAMMMMAAAwzM6zOD9tTbvoBM8/lR2vX5X4RjBgwwwAADDDDAAAMMxFrMYOfRcUrV/k/5X4RjBgwwwAADDDDAAAMMxDrM4NDJjz21BaS030//IhwzYIABBhhggAEGGGBgXv4M2m5M83mnuIDsfEf+F+KYAQMMMMAAAwwwwAADsfwZbJ3a8rG/gJx8wAK+EMcMGGCAAQYYYIABBhioC59B6T986gvIPJ8Rpb8t/YtxzIABBhhggAEGGGCAgXnhM3hknJZq+6UFfDGOGTDAAAMMMMAAAwwwUJc6g3Yijsy3Pz0LyHZ/eP4X5JgBAwwwwAADDDDAAAOx3Bn8apy29v4aVm1vWMAX5ZgBAwwwwAADDDDAAAN1gTPY2v3iOK3t/UBJ9hflmAEDDDDAAAMMMMAAA/PiZlDaVaf+z+/evNo+PEp7d/oX55gBAwwwwAADDDDAAAPzomZQ2k/HgVTaL6R/cY4ZMMAAAwwwwAADDDAwL2cG7drY7h91MAvI3n+4tmvyv0jHDBhggAEGGGCAAQYYiGXM4MI40PZ+uj3/i3TMgAEGGGCAAQYYYICBuoAZlJ1POeAFpH34/r/xm/2FOmbAAAMMMMAAAwwwwMCcPIPfipVU2ve57PTLdsyAAQYYYIABBhhgYE6bQWkn43D/6NUsIEfnc6O0v3XhvukZYIABBhhggAEGGBjUQOnPiJW21T5j/yfes79wxwwYYIABBhhggAEGGJhXO4N2eWzP7x8rr/YLXLZveAYYYIABBhhggAEGBjJQ2nVR+8MipXk+M2r70/QhOGbAAAMMMMAAAwwwwMC8ohn8SKR2eOceUftbXbhvegYYYIABBhhggAEGNtxA6ZfFkfmcSG/rxCdGbcfTB+KYAQMMMMAAAwwwwAAD8wEtH2+My47fPRbTVn/E/j/F5cJ90zPAAAMMMMAAAwwwsFkGSrs6yskHxOKq7Wtv/KGU/CE5ZsAAAwwwwHHoKD4AACAASURBVAADDDDAwHzqM2i7sd0/JxZbaV8epb3bZfuGZ4ABBhhggAEGGGBgzQ2UtrPs5eNf29r9giitpQ/MMQMGGGCAAQYYYIABBubb+CcfJ6L0z4q1abt9epT+dhfum54BBhhggAEGGGCAgTUzUPqbY2vnQbF23fBP9B5KH6BjBgwwwAADDDDAAAMMzLdwBtuxdeJDYm07Op8bpf10lHa9S/eNzwADDDDAAAMMMMBAX+YM9t/X208t4/d8nI622mdEbX+XPljHDBhggAEGGGCAAQYYmG86g/aGqP2RsXEdmW8fpf9Y1HaNS/eNzwADDDDAAAMMMMBAT55Bu2b//XzvPX2j2+r3jtpeELVdC102OscMGGCAAQYYYICB4QyU/d/dd2Fs7943hurSkx8Xpf+ORWQBCB0zYIABBhhggAEGBjDQ9v4m0oVRT94/hm5750Ojtqfe+HfPFnAxjhkwwAADDDDAAAMMbJKBtvez2BdEbR+e/eq/rOb5zNjqj9j/e2ilvTb/ohwzYIABBhhggAEGGFjbP+k4tL90lJ1PyX7NX5+mnXtGaV8etT89an9ZlPb3UVvPv1DHDBhggAEGGGCAAQYWY+CdUfvLo7ZfjNL+e2ztfkFcMt8p+1V+s7povl2Uqz8wtvtHRd15oGMGDDDAAAMMMMAAA8MY2N697/6PMLx8vmP2a7kkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkra5XXHW3qDsPjK3+iKg7j46t/nVR++MdM2CAAQYYYIABBhg4bQZKe2xs7fy3qP2zo+48OA61e8U8n+m1f9N7+XzH/SWj9OdEaX8ctb8lap8dM2CAAQYYYIABBhhYvYHWo7TXRum/E6X9YNT+sDg8v1/2K7NOta1+76jte6K0KUp7tw8XHy4MMMAAAwwwwAADizVQ2skovUZp3xe1f6RlYF2a5vOitK+I2i6J0q5Lh+SYAQMMMMAAAwwwwMCtX0auj9Ivi7L7pDh87K7Zr9h6b+1dzN4fX5X+Lt/kvskZYIABBhhggAEGNsdAOx6lP3f/Z0e0gC47fveo/dlR2tX5OBwzYIABBhhggAEGGDggAzf8SMGLo7YPz34FH7Oj87lRd58cpV0FuQ86BhhggAEGGGCAgWEMlNai9mfGNJ+f/Uo+TmXnS6O2N6RfvmMGDDDAAAMMMMAAA2kG2uVR+udlv5pvdlvtw6K2/+Mb3Tc6AwwwwAADDDDAAAM3/rB67T8RF823y35V36zm+Yyo/RuitmOg+bBhgAEGGGCAAQYYYOA9DPxlbO/eN/u1fTM6dPyD/KmHDxkfMgwwwAADDDDAAAPv869kXbn/Cw11Cm23T4/S/xk2HzgMMMAAAwwwwAADDNyiH1A/Gdvtq+wgt+mvXLWnRm3XgObDhgEGGGCAAQYYYICBW/WvZF0fdecplpBb097v9fCN5huNAQYYYIABBhhggIFT+eH0J1hCbtFfu+rfDJoPGwYYYIABBhhggAEGTtFAaddFaV9uCfmPKjtfsj8o33C+4RhggAEGGGCAAQYYOD0/E7LVH2EJeW8d3rlH1H4FaD5sGGCAAQYYYIABBhg4jQZKf/v+u7be44fO/YJBHzY+bBhggAEGGGCAAQYOwkDpl8XR+Vw7yL/91av+7b7ZfLMxwAADDDDAAAMMMHCgBp5lAdlruvoDorSrYPOBwwADDDDAAAMMMMDAARoo7brY2nmQJaT054Lmw4YBBhhggAEGGGCAgRUYKP0v4sL5rHGXkEPtXlHbLmw+cBhggAEGGGCAAQYYWJmBb41hK+35oPmwYYABBhhggAEGGGBgpQauiEvmO8VwTfP5fvbDh40PGwYYYIABBhhggIEEA6V9XwyX33jum80HLgMMMMAAAwwwwECOgdLftf8HAkNV+l8B50OHAQYYYIABBhhggIEsA+07Y5gu3f0Y0HzYMMAAAwwwwAADDDCQaaBdvv8LwYdoq303bD5wGGCAAQYYYIABBhhINlDaQ2KIar8UNh84DDDAAAMMMMAAAwykLyA/GxvfdOWdo7R3w+YDhwEGGGCAAQYYYICBdANXxEXz7WKjq7uPAi0dmmMGDDDAAAMMMMAAA/P+DLb6I2Kjq+0HXLZveAYYYIABBhhggAEGFmKg9B+Oja72l6UP2TEDBhhggAEGGGCAAQbmG2ewHRtd7W9y2b7hGWCAAQYYYIABBhhYioF2TWzP7x8b2ZH59vkDdsyAAQYYYIABBhhggIG46RLy0NjIDu3eD3bYGWCAAQYYYIABBhhYmIHSvz42stofmT5cxwwYYIABBhhggAEGGJhvtoA8Izay2h/nsn3DM8AAAwwwwAADDDCwMAOl/05sZKV9f/pwHTNggAEGGGCAAQYYYGC+6QLSXhUbWek/6rJ9wzPAAAMMMMAAAwwwsDQD7fLYyEp/bv5wHTNggAEGGGCAAQYYYCBu+lew3hUbWWk/CzvsDDDAAAMMMMAAAwwszUDbjY2s9BflD9cxAwYYYIABBhhggAEG4uYzODqfGxtX6S+FHXYGGGCAAQYYYIABBhZoYJrPj43LApIPyzEDBhhggAEGGGCAgWoBgcAHAQMMMMAAAwwwwAAD/gTkNOdPQHxT+WBlgAEGGGCAAQYYWKaByV/Byr8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTBaQ/EtwzIABBhhggAEGGGBgFAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTBaQ/EtwzIABBhhggAEGGGBgFAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTBaQ/EtwzIABBhhggAEGGGBgFAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTBaQ/EtwzIABBhhggAEGGGBgFAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTBaQ/EtwzIABBhhggAEGGGBgFAOTBST/EhwzYIABBhhggAEGGBjFwGQByb8ExwwYYIABBhhggAEGRjEwWUDyL8ExAwYYYIABBhhggIFRDEwWkPxLcMyAAQYYYIABBhhgYBQDkwUk/xIcM2CAAQYYYIABBhgYxcBkAcm/BMcMGGCAAQYYYIABBkYxMFlA8i/BMQMGGGCAAQYYYICBUQxMFpD8S3DMgAEGGGCAAQYYYGAUA5MFJP8SHDNggAEGGGCAAQYYGMXAZAHJvwTHDBhggAEGGGCAAQZGMTBZQPIvwTEDBhhggAEGGGCAgVEMTJu5gPxy+mAdM2CAAQYYYIABBhhgYL7pDNq1Mc1nx8ZV2k+7bN/wDDDAAAMMMMAAAwwszEDp/xgbWek/mj5cxwwYYIABBhhggAEGGJhvNoPt2Mhq+16X7RueAQYYYIABBhhggIHFGfi12Mhqf/wChuuYAQMMMMAAAwwwwAAD9SYzeFZsZLU/DHbYGWCAAQYYYIABBhhYmoH2lbGRTSc+OH+4jhkwwAADDDDAAAMMMBD/fgbbu/eNja32K4AHngEGGGCAAQYYYICBpRhox2Oez4yNrfSaP2THDBhggAEGGGCAAQYYiBtmsBUbXe1Phx12BhhggAEGGGCAAQYWYqD0H4qNbqs/In3IjhkwwAADDDDAAAMMMDDfMIOdB8dGN83nRWnNhfumZ4ABBhhggAEGGGAg3cA748L5rNj4avsj2NKxOWbAAAMMMMAAAwww8CsxRKU91mX7hmeAAQYYYIABBhhgINvAzqNjiC6e7xClXQ1cNjjHDBhggAEGGGCAgWENlP62ODKfE8NU2y+lD90xAwYYYIABBhhggIFxDTw7hqq0hyxg6I4ZMMAAAwwwwAADDIxp4NDu/WK4Si/pg3fMgAEGGGCAAQYYYGA0A6VdHEO21T83ffiOGTDAAAMMMMAAAwyMZmC7fXoMW+l/nn4BjhkwwAADDDDAAAMMjGKgtD+OoSv9s9IvwTEDBhhggAEGGGCAgWEMtIdmrwD5lf7r+RfhmAEDDDDAAAMMMMDAhhso/TeyX/2X0XTig6O2Y+kX4pgBAwwwwAADDDDAwKYaKO3qOLxzj+xX/+VUd5+cfimOGTDAAAMMMMAAAwxsrIGdp2S/8i+reT4jSrso/2IcM2CAAQYYYIABBhjYMAOlXxbTfHb2K//yKld/YJT+5vQLcsyAAQYYYIABBhhgYGMMtCtjq987+1V/uW33h0dt1+ZflGMGDDDAAAMMMMAAA2tuoLTrY2v3i7Nf8Zdf6U9MvyzHDBhggAEGGGCAAQbW38Czs1/t16fSf3QBF+aYAQMMMMAAAwwwwMC6Gvi1mOczs1/r1+uH0mt/8QIuzjEDBhhggAEGGGCAgTUz0C6Jo/O52a/069feT+qX/qL8C3TMgAEGGGCAAQYYYGCN/sWr7fn9s1/l1/1PQn4i/SIdM2CAAQYYYIABBhhYvIF2ieXjdFX7/9z/Kf70S3XMgAEGGGCAAQYYYGCRBl4cR+ZzTtv7t/aWkJ3/GqVdtYDLdcyAAQYYYIABBhhgYCEG2rVR2vfv/80hHUCX7t4nSntt/kU7ZsAAAwwwwAADDDCQbKD0t0Xtj7R3HHQXz3eI0p7nFxb60POhxwADDDDAAAMMDGzgZVGu/kDLxyq79MQnRO2vXMDlO2bAAAMMMMAAAwwwsCID7fVRdr/Q4pHV3g/alJ3viNLfDr0PPgYYYIABBhhggIHNNdCORWn/I6b5vLR3b93sr2XV3SdbRLK/MRwzYIABBhhggAEGTrOBd0btF0Q9dhfv/0ts75eu1P6EKP0vfPP75meAAQYYYIABBhhYSwN7v36i9BKlf1McmW+f/YqtW/MzIqU/N2r7u3REjhkwwAADDDDAAAMM/IcG2jX7v8W8tu+NQ+1eXvrXva1+7yj9iVH7r0Zpr4rSTvoQ8CHAAAMMMMAAAwwwkPgnHG/c/83ltT8z6u6jYprPz35l1kE2zWfHod37Re2fHbU9Jmr/hv0fZq/tqY4ZMMAAAwwwwAADDJw2A6V/e9T+uP13zu3+OXHpyY/zg+SSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmStKS25/eP6eoPiNo/0jEDBhhgYIMMHDr+QTHN52c/ZiRJozVdeefY3v38qO17o7afj9r+NGq7PGo7EbXPjhkwwAADIxhox6L2f4rS/ixqe0HU9l2xtfsFUY/dJfsxJUla96b57Njqnxu1/UyU9too7br8B59jBgwwwMAiDew9I0r/qyjtefsLydH53OzHmCRpXao7D47a/nfU/o70B5pjBgwwwMB6Gij9X6K050dtD415PiP70SZJWmJ7D4na/iD9oeWYAQMMMLBZBkr7+6j98XFkPif7USdJWkJb/RFR+yvTH1COGTDAAAMbbqBdHqU/cf+v+EqSBv2h8r0fICzt+vyHkmMGDDDAwDAGSntd1P7Z2Y9BSdIq29r94ij9bekPIccMGGCAgTEN7P3Pr9J/OQ4fu+tKn3+SpITq7pP9i1YLePg6ZsAAAwzsGXhTbLVPy3gcSpIOuovm20XpL/LA89LDAAMMMLAsA+2aqP0C/1qWJG1S03zeDb80Kvsh45gBAwwwwMD/969lvTAunM/KfmRKkk61vQ/z2n/TA89LDwMMMMDA8g20393/n2aSpDVt75c/1fZz+Q8UxwwYYIABBm6hgdL+2BIiSeta7U/3wPPSwwADDDCwdgZK//WY5zOzH6OSpFtT6d+S/gBxzIABBhhg4LYbeJYHvyStS7V9pX9q10Pfix8DDDCwAQa+IfuRKkl6X23tPChKO7mAh4ZjBgwwwAADp2ignYjt3ft6+EvSUpuuvHPU9gYPPC89DDDAAAMbZOBIHJ3PzX7ESpLe2794VdrvLeBB4ZgBAwwwwMDpNnCBB78kLa3an+CB56WHAQYYYGAjDZTWYqt9WPajVpL0r112/O5R+xXpDwjHDBhggAEGDs7Aiz34JWkplf4SD30PfQYYYICBjTZQ2nWxdeITsx+5kqTaH5b+UHDMgAEGGGBgNQYu9OCXpOxKLx78HvwMMMAAA2MYaNfEtHPP7EevJI3bdn94/sPAMQMGGGCAgRUaKP2Hsx+/kjRupf2Zh54XHwYYYICBwQy8NS6cz8p+BEvSeB3a+eQFPAQcM2CAAQYYSDDQHpr9GJak8Srt+R56XnwYYIABBgY18Kzsx7AkjdU0n+f3fqQ//BwzYIABBtIMtL/JfhRL0liV9uUe/B78DDDAAANDGzi8c4/sx7EkjVPtL0v/4HfMgAEGGGAg00DZ/cLsx7EkjdE0nx21HfPg9+BngAEGGBjbQPuB7EeyJI3RdvvU/A99xwwYYIABBtIN/Gb2I1mSxqi2p3nopT/0HDNggAEG0g2012Q/kiVpjGq7JP9D3zEDBhhggIF0A2/JfiRL0hjtfeDmf+g7ZsAAAwwwkGugtHfHPJ+R/ViWpM1uuvLOHnheehhggAEGGLjRwN5zUZJ0gNWdB3voePFggAEGGGDgRgNb7cMO8rErSartaz10vHgwwAADDDBwo4HLjt/dy4EkHWS1fZeHjhcPBhhggAEG/tXAsbsc6HNXkoav9v/poePFgwEGGGCAgRsNXDzfYfh3A0k60Gr/CQ8dLx4MMMAAAwzcaODofO7BPnglafRKe6GHjhcPBhhggAEGbjRwZD4n+9EsSZtd6S/10PHiwQADDDDAgAVEklaTBcRD14sXAwwwwMD/M+BPQCTpgLOAePHw4sEAAwwwYAGRpJVlAfHi4cWDAQYYYMACIkkrywLixcOLBwMMMMCABUSSVpYFxIuHFw8GGGCAAQuIJK0sC4gXDy8eDDDAAAMWEElaWRYQLx5ePBhggAEGLCCStLIsIF48vHgwwAADDFhAJGllWUC8eHjxYIABBhiwgEjSyrKAePHw4sEAAwwwYAGRpJVlAfHi4cWDAQYYYMACIkkrywLixcOLBwMMMMCABUSSVpYFxIuHFw8GGGCAAQuIJK0sC4gXDy8eDDDAAAMWEElaWRYQLx5ePBhggAEGLCCStLIsIF48vHgwwAADDFhAJGllWUC8eHjxYIABBhiwgEjSyrKAePHw4sEAAwwwYAGRpJVlAfHi4cWDAQYYYMACIkkrywLixcOLBwMMMMCABUSSVpYFxIuHFw8GGGCAAQuIJK0sC4gXDy8eDDDAAAMWEElaWRYQLx5ePBhggAEGLCCStLIsIF48vHgwwAADDFhAJGllWUC8eHjxYIABBhiwgEjSyrKAePHw4sEAAwwwYAGRpJVlAfHi4cWDAQYYYMACIkkrywLixcOLBwMMMMCABUSSVpYFxIuHFw8GGGCAAQuIJK0sC4gXDy8eDDDAAAMWEElaWRYQLx5ePBhggAEGLCCStLIsIF48vHgwwAADDFhAJGllWUC8eHjxYIABBhiwgEjSyrKAePHw4sEAAwwwYAGRpJVlAfHi4cWDAQYYYMACIkkrywLixcOLBwMMMMCABUSSVpYFxIuHFw8GGGCAAQuIJK0sC4gXDy8eDDDAAAMWEElaWRYQLx5ePBhggAEGLCCStLIsIF48vHgwwAADDFhAJGllWUC8eHjxYIABBhiwgEjSyrKAePHw4sEAAwwwYAGRpJVlAfHi4cWDAQYYYMACIkkrywLixcOLBwMMMMCABUSSVpYFxIuHFw8GGGCAAQuIJK0sC4gXDy8eDDDAAAMWEElaWRYQLx5ePBhggAEGLCCStLIsIF48vHgwwAADDFhAJGllWUC8eHjxYIABBhiwgEjSyrKAePHw4sEAAwwwYAGRpJVlAfHi4cWDAQYYYMACIkkrywLixcOLBwMMMMCABUSSVpYFxIuHFw8GGGCAAQuIJK0sC4gXDy8eDDDAAAMWEElaWRYQLx5ePBhggAEGLCCStLIsIF48vHgwwAADDFhAJGllWUC8eHjxYIABBhiwgEjSyrKAePHw4sEAAwwwYAGRpJVlAfHi4cWDAQYYYMACIkkrywLixcOLBwMMMMCABUSSVpYFxIuHFw8GGGCAAQuIJK0sC4gXDy8eDDDAAAMWEElaWRYQLx5ePBhggAEGLCCStLIsIF48vHgwwAADDFhAJGllWUC8eHjxYIABBhiwgEjSyrKAePHw4sEAAwwwYAGRpJVlAfHi4cWDAQYYYMACIkkrywLixcOLBwMMMMCABUSSVpYFxIuHFw8GGGCAAQuIJFlAvBB4IWCAAQYYSDBwZD7HW4gkHWT+BMQD3kseAwwwwIAFRJJWlgXEi4cXDwYYYIABC4gkrSwLiBcPLx4MMMAAAxYQSVpZtf+KB4+XDwYYYIABBm40cOF81uoewpI0YqU930PHiwcDDDDAAAN9jtJa9mNZkja/2p/toePFgwEGGGCAgX0D78h+LEvS5lfb0zx0vHgwwAADDDCwZ6C9PvuxLEmbX9l9koeOFw8GGGCAAQb2/wrWq7Ify5K0+ZXdL/TQ8eLBAAMMMMDA/p+A/G72Y1mSNr/D/aM9dLx4MMAAAwwwsG/g2dmPZUna/Pb+ucHaugePlw8GGGCAgeENlP5N2Y9lSRqj2l4z/EPHi4cXDwYYYICB7f7w7EeyJI1RaT/rwevBywADDDAwtoF2bVwy3yn7kSxJY1Tbl+V/8DtmwAADDDCQaKD0v8h+HEvSOL3iqrtFadd58Hn5YYABBhgY1kDpz8l+HEvSWNX+l+kf/o4ZMMAAAwxkGdje/aLsR7EkjVVp3+fB78HPAAMMMDCmgXYiLp7vkP0olqSxOrxzj/0fwEt/CDhmwAADDDCwYgOlvzT7MSxJY1bbn3joefFhgAEGGBjOgL9+JUlJbbevSn8IOGbAAAMMMLBaA1fERfPtsh69kjR2R+ZzovQ3evh7+DPAAAMMDGOg9GdkP34laexq/7b0h4FjBgwwwAADK1k+2snY3vnQ7EevJI3dNJ8Xpb/Zw9/DnwEGGGBg8w20X8x+7EqS9qq7T85/KDhmwAADDDBwoMvHNXHp7sd48EvSEprms6O0V3nweflhgAEGGNhYA6X9r+zHrSTp31faQ6K069MfEI4ZMMAAAwycfgNXxHT1B3jwS9LSKv2XPfg9+BlggAEGNs/A7pOzH7GSpPfWdOWdo7Y35D8oHDNggAEGGDhtBg7FhfNZHvyStNS2dh60/88Uevh7+DPAAAMMrL2Bdjwu3b1P9qNVkvS+qu2p+Q8NxwwYYIABBk55AfkaD31JWofm+cyo/UIPPi8/DDDAAANrjTaKDgAAAZ5JREFUa6C0F2Y/TiVJt6aj87lR25+kP0AcM2CAAQYYuPUGLt1/jkmS1qxL5jtFba/28PfwZ4ABBhhYGwOl/W3UY3fJfoRKkm5r0849o7TXpT9QHDNggAEGGHifBtrr41C7l4e+JK17h45/UJT+Vx7+Hv4MMMAAA4s1sPc/y/b+p5kkaZN+R0jfTn/AOGbAAAMMMPCef/Lxmrjs+N2zH5WSpNPdRfPtoraf8/D38GeAAQYYWI6B9of7/5NMkrTB7f276qW1/IeOYwYMMMDAsAZKuz5qf+b+Px0vSRqg7Z1Pitr+Ov0B5JgBAwwwMKKBf4rSPy/7UShJWnVH5nNu+K3pbXcBDyPHDBhggIEx/tTjxXH42F1X/syTJC2oevL+fmnhAh7MjhkwwMBmG3hl1PbQ7EeeJGlJlfaQKO3PFvCQcsyAAQYY2BQDpR2N2h4T83xG9mNOkrTUtvrnRmm/H7Vdm/7gcsyAAQYYWD8DpV0XtV0SZedL/ZC5JOmWd3jnHlHb06K0v09/mDlmwAADDCzfwA3Piwv8NnNJirXr/wIs+AusYkGeiwAAAABJRU5ErkJggg==", kt = "data:image/png;base64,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", xr = ["disabled"], Fr = {
  key: 0,
  class: "reevit-spinner"
}, Pr = ["data-step"], zr = {
  key: 4,
  class: "reevit-result",
  "data-reevit": "failure"
}, Ur = { class: "reevit-text" }, Lr = 3, hs = /* @__PURE__ */ re({
  __name: "ReevitCheckout",
  props: {
    publicKey: {},
    sessionSecret: {},
    amount: {},
    currency: {},
    idempotencyKey: {},
    email: {},
    phone: {},
    customerName: {},
    reference: {},
    metadata: {},
    customFields: {},
    paymentLinkCode: {},
    paymentMethods: {},
    theme: {},
    isOpen: { type: Boolean },
    apiBaseUrl: {},
    initialPaymentIntent: {},
    successDelayMs: {},
    returnUrl: {}
  },
  emits: ["success", "error", "close", "stateChange"],
  setup(e, { emit: A }) {
    const n = {
      paystack: { src: bt, kind: "icon" },
      hubtel: { src: Yt, kind: "icon" },
      flutterwave: { src: Gt, kind: "icon" },
      monnify: { src: yt, kind: "word" },
      mpesa: { src: Zr, kind: "word" },
      stripe: { src: kt, kind: "word" }
    }, o = (s) => s.replace(/^\w/, (D) => D.toUpperCase()), t = e, a = A;
    t.sessionSecret || t.initialPaymentIntent || t.paymentLinkCode || typeof t.amount == "number" && t.currency || a("error", {
      code: "invalid_checkout_config",
      message: "amount and currency are required when creating a payment intent in the browser.",
      recoverable: !1
    });
    const {
      status: u,
      paymentIntent: m,
      selectedMethod: E,
      result: d,
      error: i,
      confirmation: w,
      initialize: g,
      selectMethod: h,
      processPayment: f,
      completeDirectPayment: Q,
      reset: z,
      close: F
    } = st({
      config: {
        publicKey: t.publicKey,
        sessionSecret: t.sessionSecret,
        amount: t.amount,
        currency: t.currency,
        idempotencyKey: t.idempotencyKey,
        email: t.email,
        phone: t.phone,
        customerName: t.customerName,
        reference: t.reference,
        metadata: t.metadata,
        customFields: t.customFields,
        paymentLinkCode: t.paymentLinkCode,
        paymentMethods: t.paymentMethods,
        initialPaymentIntent: t.initialPaymentIntent
      },
      apiBaseUrl: t.apiBaseUrl,
      onSuccess: (s) => {
        Be = !1, G();
        const D = we.value;
        if (D <= 0) {
          Y(s);
          return;
        }
        ee.value = setTimeout(() => {
          ee.value = null, Y(s);
        }, D);
      },
      onError: (s) => a("error", s),
      onClose: () => a("close"),
      onStateChange: (s) => a("stateChange", s)
    }), N = L(t.isOpen ?? !1), I = L("list"), b = L(null), W = L(null), P = L(null), T = L(!1), V = L(!1), ee = L(null), we = v(() => t.successDelayMs ?? 5e3);
    let Be = !1, R = !1, U = 0, K = 0, j = null;
    const oe = v(() => m.value?.amount ?? t.amount ?? 0), J = v(() => m.value?.currency ?? t.currency ?? "GHS"), G = () => {
      ee.value && (clearTimeout(ee.value), ee.value = null);
    }, S = () => {
      Je(), I.value = "list", b.value = null, W.value = null, P.value = null, T.value = !1, V.value = !1;
    }, p = () => {
      j?.cancel(), j = null;
    }, B = () => {
      p(), G(), U += 1, N.value = !1, F(), S();
    }, Y = (s) => {
      G(), Be || (Be = !0, a("success", s)), B();
    };
    Ce(() => t.isOpen, (s) => {
      s !== void 0 && (N.value = s);
    }), Ce(N, (s) => {
      s || (U += 1, p(), Je());
    });
    const q = () => {
      N.value = !0, S();
    };
    Ce(
      N,
      (s) => {
        s && u.value === "idle" && !m.value && g();
      },
      { immediate: !0 }
    );
    const Ae = v(
      () => t.paymentMethods?.length ? t.paymentMethods : ["card", "mobile_money"]
    ), te = {
      hubtel: "Hubtel",
      paystack: "Paystack",
      flutterwave: "Flutterwave",
      monnify: "Monnify",
      mpesa: "M-Pesa",
      stripe: "Stripe"
    }, Z = v(() => {
      const s = m.value;
      if (!s) return [];
      const D = new Set(Ae.value), y = (s.availableProviders || []).map((X) => {
        const Ne = X.provider.toLowerCase().includes("hubtel") ? X.methods.filter((ce) => ce === "card" || ce === "mobile_money") : X.methods;
        return {
          ...X,
          methods: Ne.filter((ce) => D.has(ce))
        };
      }).filter((X) => X.methods.length > 0);
      if (y.length > 0)
        return y;
      const de = s.recommendedPsp.toLowerCase().includes("hubtel") ? Ae.value.filter((X) => X === "card" || X === "mobile_money") : Ae.value;
      return [
        {
          provider: s.recommendedPsp,
          name: te[s.recommendedPsp] || s.recommendedPsp,
          methods: de
        }
      ];
    }), se = v(
      () => $o.filter((s) => Z.value.some((D) => D.methods.includes(s)))
    ), ae = (s) => {
      const D = m.value?.recommendedPsp?.toLowerCase();
      return Z.value.find((y) => y.provider.toLowerCase() === D && y.methods.includes(s)) || Z.value.find((y) => y.methods.includes(s));
    }, ve = (s) => {
      if (!t.sessionSecret || s !== "mobile_money" && s !== "bank_transfer") return;
      const D = m.value?.recommendedPsp?.toLowerCase(), y = Z.value.map((de) => ({ provider: de, option: de.methodOptions?.find((X) => X.method === s && X.flow === "direct") })).filter((de) => !!de.option);
      return y.find((de) => de.provider.provider.toLowerCase() === D) ?? y[0];
    }, ie = v(() => ve("mobile_money")), Ie = v(() => ve("bank_transfer")), je = v(() => se.value.length === 1 ? se.value[0] : null), Te = v(() => je.value === "mobile_money" && !!ie.value), He = v(() => je.value === "bank_transfer" && !!Ie.value), me = v(() => {
      const s = je.value;
      return Te.value || s !== "mobile_money" ? !1 : !!ae(s)?.provider.toLowerCase().includes("mpesa");
    }), pe = v(
      () => I.value === "list" && Te.value ? "direct" : I.value === "list" && He.value ? "bank" : I.value === "list" && me.value ? "phone" : I.value
    ), Ge = v(() => Hn({ baseUrl: t.apiBaseUrl })), Xe = {
      charge: (...s) => Ge.value.charge(...s),
      status: (...s) => Ge.value.status(...s),
      action: (...s) => Ge.value.action(...s),
      resend: (...s) => Ge.value.resend(...s)
    }, be = L(null), ne = Tn({
      api: Xe,
      sessionSecret: () => t.sessionSecret,
      provider: () => ie.value?.provider.provider ?? "",
      onSuccess: (s, D) => {
        const y = D?.network ? mt[D.network] : void 0;
        be.value = D && y ? `${y} · ${wA(D.phone)}` : null, Q({
          paymentId: s.id,
          reference: t.reference || "",
          amount: s.amount,
          currency: s.currency,
          paymentMethod: "mobile_money",
          psp: ie.value?.provider.provider ?? s.provider_display ?? "",
          pspReference: s.id,
          status: "success",
          metadata: { backend_status: s.status, rerouted: s.rerouted, receipt_url: s.receipt_url, network: D?.network }
        });
      },
      onFailure: (s) => a("error", { code: s.code, message: s.message, recoverable: s.retryable })
    }), ge = L(null), _ = zn({
      api: Xe,
      sessionSecret: () => t.sessionSecret,
      provider: () => Ie.value?.provider.provider ?? "",
      onSuccess: (s, D) => {
        ge.value = D?.bank ? `Bank transfer · ${D.bank}` : null, Q({
          paymentId: s.id,
          reference: t.reference || "",
          amount: s.amount,
          currency: s.currency,
          paymentMethod: "bank_transfer",
          psp: Ie.value?.provider.provider ?? s.provider_display ?? "",
          pspReference: s.id,
          status: "success",
          metadata: { backend_status: s.status, rerouted: s.rerouted, receipt_url: s.receipt_url }
        });
      },
      onFailure: (s) => a("error", { code: s.code, message: s.message, recoverable: s.retryable })
    });
    function Je() {
      ne.reset(), _.reset();
    }
    Ce(
      () => [N.value, pe.value, _.state.phase, !!m.value, !!Ie.value],
      ([s, D, y, de, X]) => {
        s && D === "bank" && y === "idle" && de && X && _.start();
      },
      { immediate: !0 }
    );
    const Nt = async (s, D) => {
      const y = m.value;
      if (!y) return;
      const de = U, X = () => de === U && N.value && m.value?.id === y.id && w.value === "idle" && u.value !== "success", Ne = b.value?.phone || t.phone;
      try {
        if (s === "paystack")
          await Gr({
            key: y.pspPublicKey || t.publicKey || "",
            email: t.email || "",
            phone: Ne,
            amount: oe.value,
            currency: J.value,
            ref: y.id,
            accessCode: y.clientSecret,
            channels: D === "mobile_money" ? ["mobile_money"] : ["card"],
            metadata: {
              ...t.metadata,
              org_id: y.orgId ?? t.metadata?.org_id,
              payment_id: y.id,
              connection_id: y.connectionId ?? t.metadata?.connection_id,
              customer_phone: Ne
            },
            onSuccess: (ce) => {
              X() && Ze(ce);
            },
            onClose: () => {
              X() && qe();
            }
          });
        else if (s === "hubtel") {
          p();
          const ce = await Yr({
            paymentId: y.id,
            amount: y.amount,
            currency: y.currency,
            clientSecret: y.clientSecret,
            publicKey: t.publicKey,
            apiBaseUrl: t.apiBaseUrl,
            clientReference: y.providerRefId || y.reference || y.id,
            onOpen: () => {
              X() && (V.value = !0);
            },
            onSuccess: (Fe) => {
              X() && Ze(Fe);
            },
            onError: (Fe) => {
              X() && Ve(Fe);
            },
            onClose: () => {
              X() && qe();
            }
          });
          X() ? j = ce : ce.cancel();
        } else if (s === "flutterwave")
          await br({
            public_key: y.pspPublicKey || t.publicKey || "",
            tx_ref: yr(y),
            amount: Jn(oe.value, J.value),
            currency: J.value,
            customer: {
              email: t.email || "",
              phone_number: Ne
            },
            meta: {
              ...t.metadata,
              org_id: y.orgId ?? t.metadata?.org_id,
              payment_id: y.id,
              connection_id: y.connectionId ?? t.metadata?.connection_id,
              customer_phone: Ne
            },
            redirect_url: t.returnUrl,
            callback: (ce) => {
              X() && Ze(ce);
            },
            onclose: () => {
              X() && qe();
            }
          });
        else if (s === "monnify") {
          const ce = y.pspPublicKey || t.publicKey || "", Fe = t.metadata?.contract_code || t.publicKey || "";
          if (!ce || !Fe) {
            Ve({
              code: "MONNIFY_CONFIG_MISSING",
              message: "Monnify configuration is missing. Please check your API key and contract code."
            });
            return;
          }
          await kr({
            apiKey: ce,
            contractCode: Fe,
            amount: oe.value,
            currency: J.value,
            reference: y.reference || y.id,
            customerName: t.metadata?.customer_name || t.email || "",
            customerEmail: t.email || "",
            customerPhone: Ne,
            metadata: t.metadata,
            onSuccess: (Kt) => {
              X() && Ze(Kt);
            },
            onClose: () => {
              X() && qe();
            }
          });
        }
      } catch (ce) {
        if (!X()) return;
        Ve({
          code: "BRIDGE_ERROR",
          message: ce instanceof Error ? ce.message : "Failed to open payment gateway"
        });
      }
    }, pA = async (s, D, y) => {
      if (R) return;
      R = !0;
      const de = ++U;
      W.value = D.provider, h(s), I.value = "preparing";
      try {
        if (!t.initialPaymentIntent) {
          const X = await g(s, {
            allowedProviders: [D.provider],
            phone: y?.phone,
            attempt: y?.attempt
          });
          if (de !== U) return;
          if (!X) {
            I.value = "list";
            return;
          }
          h(s);
        }
        I.value = "bridge";
      } finally {
        R = !1;
      }
      await Nt(D.provider.toLowerCase(), s);
    }, Rt = (s) => {
      if (R) return;
      const D = ae(s);
      if (!D) {
        a("error", {
          code: "UNSUPPORTED_CHECKOUT_SELECTION",
          message: "No connected provider supports this payment method.",
          recoverable: !0
        });
        return;
      }
      const y = ve(s);
      if (y && s === "bank_transfer") {
        W.value = y.provider.provider, h(s), I.value = "bank";
        return;
      }
      if (y) {
        W.value = y.provider.provider, h(s), ne.useAnotherNumber(), I.value = "direct";
        return;
      }
      if (s === "mobile_money" && D.provider.toLowerCase().includes("mpesa")) {
        W.value = D.provider, h(s), I.value = "phone";
        return;
      }
      pA(s, D);
    }, DA = (s) => {
      const D = ae("mobile_money");
      if (!D) return;
      const y = K;
      if (y > Lr) {
        a("error", {
          code: "TOO_MANY_ATTEMPTS",
          message: "Too many attempts. Please close this window and start again.",
          recoverable: !1
        });
        return;
      }
      K += 1, b.value = s, pA("mobile_money", D, { phone: s.phone, attempt: y });
    }, St = (s) => {
      const D = ie.value?.option.networks ?? [];
      ne.start({ phone: s.phone, network: D.includes(s.network) ? s.network : void 0 });
    }, Ze = (s) => {
      U += 1, f({ ...s, momoData: b.value });
    }, Ve = (s) => {
      U += 1, p(), I.value = "list", P.value = s, a("error", s);
    }, qe = () => {
      U += 1, j = null, I.value = "list";
    }, Ye = () => {
      U += 1, ne.useAnotherNumber(), p(), I.value = "list", W.value = null;
    }, Tt = (s) => {
      s.code === "STRIPE_INIT_ERROR" || s.code === "NOT_INITIALIZED" ? Ve(s) : a("error", s);
    }, Zt = async () => {
      U += 1, p(), P.value = null, b.value = null, I.value = "list", W.value = null, u.value === "failed" && (await z(), !m.value && !t.initialPaymentIntent && await g());
    }, ye = v(() => ({
      ...m.value?.branding || {},
      ...t.theme || {}
    })), xt = v(() => ln(ye.value)), Ft = v(() => {
      const s = {};
      return ye.value.buttonBackgroundColor && (s["--rv-cta-bg"] = ye.value.buttonBackgroundColor), ye.value.buttonTextColor && (s["--rv-cta-fg"] = ye.value.buttonTextColor), Object.keys(s).length > 0 ? s : void 0;
    }), dA = v(() => ye.value.companyName), MA = v(() => {
      const s = ye.value.darkMode;
      if (typeof s == "boolean")
        return s ? "dark" : "light";
      if (typeof document < "u") {
        if (document.documentElement.classList.contains("dark")) return "dark";
        if (document.documentElement.classList.contains("light")) return "light";
      }
    }), GA = v(() => {
      const s = ie.value?.option;
      return s ? s.networks.length === 1 && s.networks[0] === "mpesa" : J.value === "KES";
    }), uA = v(() => u.value === "loading" || u.value === "processing"), mA = v(() => W.value || m.value?.recommendedPsp || "paystack"), ke = v(() => mA.value.toLowerCase()), xe = v(
      () => Z.value.find((s) => s.provider.toLowerCase() === ke.value)?.name || o(mA.value)
    ), Pt = v(() => ea(J.value)), YA = v(() => {
      const s = m.value, D = s?.reference;
      return t.reference || (D && D !== s?.id && D !== s?.providerRefId ? D : void 0);
    }), zt = v(() => u.value === "failed" && !!i.value || !!P.value), O = v(() => {
      if (u.value === "success" && d.value) return "receipt";
      if (zt.value) return "failure";
      if (w.value === "unconfirmed") return "unconfirmed";
      if (w.value === "confirming") return "confirming";
      if (u.value === "processing") return "processing";
      if (!m.value) return "loading";
      if (pe.value === "bank") {
        const s = _.state.phase;
        return s === "confirming" ? "bank-conf" : s === "notSeen" ? "bank-miss" : s === "failed" && _.state.failure ? "bank-fail" : (s === "details" || s === "expired") && _.state.details ? "bank" : "bank-start";
      }
      if (pe.value === "direct") {
        const s = ne.state.phase;
        return s === "waiting" ? "momo-wait" : s === "code" || s === "submitting" ? "momo-code" : s === "failed" && ne.state.failure ? "momo-fail" : "momo";
      }
      return pe.value === "preparing" ? "preparing" : pe.value === "bridge" ? "bridge" : pe.value === "phone" ? "phone" : "list";
    }), _e = v(() => O.value === "preparing" ? "bridge" : O.value), yA = L("fade"), bA = (s) => s === "phone" || s === "preparing" || s === "bridge" || s === "momo" || s === "bank-start" || s === "bank", kA = (s) => s === "momo-wait" || s === "momo-code" || s === "momo-fail" || s === "bank-conf" || s === "bank-miss" || s === "bank-fail";
    Ce(
      _e,
      (s, D) => {
        yA.value = s === "list" && (bA(D) || kA(D)) || (s === "momo" || s === "bank") && kA(D) ? "back" : bA(s) && D === "list" ? "forward" : "fade";
      },
      { flush: "sync" }
    );
    const NA = v(
      () => O.value === "bridge" || O.value === "processing" || O.value === "momo-wait" || O.value === "momo-code" || O.value === "bank" && _.state.phase !== "expired" || O.value === "bank-conf" || O.value === "bank-miss"
    ), RA = () => {
      d.value && Y(d.value);
    }, Ut = () => {
      if (O.value === "receipt") {
        RA();
        return;
      }
      if (NA.value) {
        T.value = !0;
        return;
      }
      B();
    };
    Ce(NA, (s) => {
      !s && T.value && (T.value = !1);
    });
    const Lt = v(() => {
      const s = m.value?.recommendedPsp?.toLowerCase(), D = (W.value || Z.value.find((de) => de.provider.toLowerCase() === s)?.provider || Z.value[0]?.provider || "").toLowerCase(), y = n[D];
      return y?.src ? { id: D, name: o(D), src: y.src, kind: y.kind } : null;
    }), gA = v(() => E.value ? CA[E.value] : "Payment"), $e = v(() => QA(oe.value, J.value));
    v(() => cn(oe.value, J.value));
    const jt = v(
      () => ({
        loading: "Preparing checkout",
        list: "Choose a payment method",
        phone: "Mobile money",
        momo: "Mobile money",
        "momo-wait": "Waiting for your approval",
        "momo-code": "Enter your code",
        "momo-fail": ne.state.failure?.title ?? "Payment failed",
        "bank-start": "Getting account details",
        bank: _.state.phase === "expired" ? "Account details expired" : "Bank transfer",
        "bank-conf": "Confirming your transfer",
        "bank-miss": "We haven’t seen it yet",
        "bank-fail": _.state.failure?.title ?? "Payment failed",
        preparing: `Opening ${xe.value}`,
        bridge: `Opening ${xe.value}`,
        processing: "Processing payment",
        confirming: "Confirming your payment",
        unconfirmed: "Still confirming this payment",
        receipt: "Payment received",
        failure: "Payment failed"
      })[O.value]
    ), Ht = v(() => {
      const s = d.value;
      return s ? Z.value.find((D) => D.provider.toLowerCase() === s.psp?.toLowerCase())?.name || o(s.psp || xe.value) : "";
    }), Jt = v(
      () => P.value?.message || i.value?.message || "Something went wrong. Please try again."
    ), qt = v(() => m.value?.reference || t.reference), Wt = v(
      () => ke.value === "hubtel" && V.value ? "Complete your payment with Hubtel" : `Opening ${xe.value}…`
    );
    return Ce(N, (s) => {
      s ? document.body.style.overflow = "hidden" : document.body.style.overflow = "";
    }), Oe(() => {
      ++U, ee.value && d.value && !Be && (Be = !0, a("success", d.value)), p(), document.body.style.overflow = "", G();
    }), (s, D) => (c(), C("div", {
      class: "reevit-sdk-container",
      style: Ee(xt.value)
    }, [
      Le(s.$slots, "default", {
        open: q,
        isLoading: uA.value
      }, () => [
        r("button", {
          type: "button",
          class: "reevit-pay-button",
          disabled: uA.value,
          onClick: q
        }, [
          uA.value ? (c(), C("span", Fr)) : Le(s.$slots, "button-text", {}, () => [
            D[4] || (D[4] = le("Pay Now", -1))
          ], void 0, 1)
        ], 8, xr)
      ]),
      (c(), H(_t, { to: "body" }, [
        N.value ? (c(), H(No, {
          key: 0,
          theme: MA.value,
          "style-vars": Ft.value,
          "brand-name": dA.value || "Checkout",
          "has-brand-name": !!dA.value,
          "logo-url": ye.value.logoUrl,
          "amount-text": $e.value,
          "order-ref": YA.value,
          "footer-provider": Lt.value,
          "view-key": _e.value,
          announce: jt.value,
          "confirm-open": T.value,
          onRequestClose: Ut,
          onStay: D[3] || (D[3] = (y) => T.value = !1),
          onLeave: B
        }, {
          default: ue(() => [
            (c(), C("div", {
              key: _e.value,
              class: Qe(`reevit-panel reevit-panel--${yA.value}`),
              "data-reevit": "panel",
              "data-step": _e.value
            }, [
              O.value === "loading" ? (c(), H(Re, {
                key: 0,
                title: "Preparing checkout"
              })) : O.value === "processing" ? (c(), H(Re, {
                key: 1,
                title: "Processing payment",
                message: "Please don’t close this window."
              })) : O.value === "confirming" ? (c(), H(Ko, {
                key: 2,
                provider: xe.value
              }, null, 8, ["provider"])) : O.value === "unconfirmed" ? (c(), H(Fo, {
                key: 3,
                onDone: B
              })) : O.value === "receipt" && k(d) ? (c(), H(cr, {
                key: 4,
                reference: k(d).reference || k(d).paymentId,
                method: k(d).paymentMethod === "mobile_money" && be.value || k(d).paymentMethod === "bank_transfer" && ge.value || k(CA)[k(d).paymentMethod] || gA.value,
                provider: Ht.value,
                "merchant-name": dA.value || "Checkout",
                "order-ref": YA.value,
                "amount-text": $e.value,
                note: k(d).metadata?.rerouted === !0 ? k(Rn) : void 0,
                onDone: RA
              }, null, 8, ["reference", "method", "provider", "merchant-name", "order-ref", "amount-text", "note"])) : O.value === "failure" ? (c(), H(Zo, {
                key: 5,
                title: k(m) ? "Payment failed" : "Couldn’t start checkout",
                message: Jt.value,
                onRetry: Zt
              }, null, 8, ["title", "message"])) : O.value === "phone" ? (c(), C($, { key: 6 }, [
                De(Ue, {
                  title: "Mobile money",
                  back: !me.value,
                  onBack: Ye
                }, null, 8, ["back"]),
                De(qA, {
                  mode: "mpesa",
                  "initial-phone": b.value?.phone || t.phone,
                  "submit-label": `Pay ${$e.value}`,
                  "hide-cancel": "",
                  onSubmit: DA
                }, null, 8, ["initial-phone", "submit-label"])
              ], 64)) : O.value === "momo" ? (c(), C($, { key: 7 }, [
                De(Ue, {
                  title: "Mobile money",
                  back: !Te.value,
                  onBack: Ye
                }, null, 8, ["back"]),
                De(qA, {
                  mode: GA.value ? "mpesa" : "network",
                  networks: GA.value ? void 0 : ie.value?.option.networks,
                  "initial-phone": k(ne).state.input?.phone || b.value?.phone || t.phone,
                  "submit-label": `Pay ${$e.value}`,
                  "hide-cancel": "",
                  loading: k(ne).state.phase === "starting",
                  notice: k(ne).state.formNotice,
                  onSubmit: St
                }, null, 8, ["mode", "networks", "initial-phone", "submit-label", "loading", "notice"])
              ], 64)) : O.value === "momo-wait" ? (c(), H(Ka, {
                key: 8,
                charge: k(ne),
                "phone-text": k(ne).state.input ? k(wA)(k(ne).state.input.phone) : k(ne).state.attempt?.next_action?.phone_masked ?? "",
                network: k(ne).state.input?.network ?? k(ne).state.attempt?.next_action?.network ?? (J.value === "KES" ? "mpesa" : void 0)
              }, null, 8, ["charge", "phone-text", "network"])) : O.value === "momo-code" ? (c(), H(ya, {
                key: `${k(ne).state.attempt?.id}:${k(ne).state.codeKind}`,
                charge: k(ne)
              }, null, 8, ["charge"])) : O.value === "momo-fail" && k(ne).state.failure ? (c(), H(xa, {
                key: 10,
                charge: k(ne),
                failure: k(ne).state.failure,
                "can-choose-another": se.value.length > 1,
                onChooseAnother: Ye,
                onClose: B
              }, null, 8, ["charge", "failure", "can-choose-another"])) : O.value === "bank-start" ? (c(), C($, { key: 11 }, [
                De(Ue, {
                  title: "Bank transfer",
                  back: !He.value,
                  onBack: Ye
                }, null, 8, ["back"]),
                De(Re, {
                  variant: "line",
                  title: "Getting account details…"
                })
              ], 64)) : O.value === "bank" && k(_).state.details ? (c(), H(co, {
                key: 12,
                bank: k(_),
                details: k(_).state.details,
                currency: J.value,
                "amount-text": k(QA)(k(_).state.details.amount || oe.value, J.value),
                back: !He.value,
                onBack: Ye
              }, null, 8, ["bank", "details", "currency", "amount-text", "back"])) : O.value === "bank-conf" ? (c(), H(Re, {
                key: 13,
                title: "Confirming your transfer",
                message: "This usually takes a moment."
              })) : O.value === "bank-miss" ? (c(), H(Qo, {
                key: 14,
                bank: k(_)
              }, null, 8, ["bank"])) : O.value === "bank-fail" && k(_).state.failure ? (c(), H(wo, {
                key: 15,
                bank: k(_),
                failure: k(_).state.failure,
                "can-choose-another": se.value.length > 1,
                onChooseAnother: Ye,
                onClose: B
              }, null, 8, ["bank", "failure", "can-choose-another"])) : O.value === "preparing" ? (c(), C($, { key: 16 }, [
                ke.value !== "mpesa" ? (c(), H(Ue, {
                  key: 0,
                  title: gA.value,
                  back: "",
                  onBack: Ye
                }, null, 8, ["title"])) : x("", !0),
                De(Re, {
                  variant: "line",
                  title: `Opening ${xe.value}…`
                }, null, 8, ["title"])
              ], 64)) : O.value === "bridge" ? (c(), C($, { key: 17 }, [
                ke.value !== "mpesa" ? (c(), H(Ue, {
                  key: 0,
                  title: gA.value,
                  back: "",
                  onBack: qe
                }, null, 8, ["title"])) : x("", !0),
                ke.value === "mpesa" ? (c(), H(or, {
                  key: k(m)?.id,
                  "payment-id": k(m)?.id || "",
                  amount: oe.value,
                  currency: J.value,
                  "client-secret": k(m)?.clientSecret,
                  "public-key": t.publicKey,
                  "api-base-url": t.apiBaseUrl,
                  "phone-number": b.value?.phone || t.phone || "",
                  reference: qt.value,
                  "can-retry": !!b.value,
                  "can-change-number": "",
                  onRetry: D[0] || (D[0] = (y) => b.value && DA(b.value)),
                  onChangeNumber: D[1] || (D[1] = (y) => I.value = "phone"),
                  onSuccess: Ze,
                  onError: D[2] || (D[2] = (y) => a("error", y))
                }, null, 8, ["payment-id", "amount", "currency", "client-secret", "public-key", "api-base-url", "phone-number", "reference", "can-retry"])) : ke.value === "stripe" ? (c(), H(Tr, {
                  key: 2,
                  "publishable-key": k(m)?.pspPublicKey || t.publicKey || "",
                  "client-secret": k(m)?.clientSecret || "",
                  amount: oe.value,
                  currency: J.value,
                  dark: MA.value === "dark",
                  onSuccess: Ze,
                  onError: Tt
                }, null, 8, ["publishable-key", "client-secret", "amount", "currency", "dark"])) : ke.value in n ? (c(), H(Re, {
                  key: 3,
                  variant: "line",
                  title: Wt.value
                }, null, 8, ["title"])) : (c(), C("div", zr, [
                  D[5] || (D[5] = r("h2", {
                    class: "reevit-panel-title",
                    tabindex: "-1",
                    "data-reevit": "panel-title"
                  }, [
                    r("span", {
                      class: "reevit-fail-dot",
                      "aria-hidden": "true"
                    }),
                    le("Provider not supported ")
                  ], -1)),
                  r("p", Ur, M(mA.value) + " is not supported.", 1),
                  r("button", {
                    type: "button",
                    class: "reevit-cta",
                    "data-reevit": "cta",
                    "data-first": "",
                    onClick: Ye
                  }, "Go back")
                ]))
              ], 64)) : (c(), H(ra, {
                key: 18,
                methods: se.value,
                country: Pt.value,
                onPick: Rt
              }, null, 8, ["methods", "country"]))
            ], 10, Pr))
          ]),
          _: 1
        }, 8, ["theme", "style-vars", "brand-name", "has-brand-name", "logo-url", "amount-text", "order-ref", "footer-provider", "view-key", "announce", "confirm-open"])) : x("", !0)
      ]))
    ], 4));
  }
}), jr = {
  key: 0,
  class: "reevit-method-selector__label"
}, Hr = ["disabled", "aria-pressed", "onClick"], Jr = { class: "reevit-method-option__icon-wrapper" }, qr = {
  key: 0,
  class: "reevit-method-option__logos"
}, Wr = ["src"], Kr = {
  key: 1,
  class: "reevit-method-option__icon"
}, Or = { class: "reevit-method-option__content" }, Xr = {
  key: 0,
  class: "reevit-method-option__check"
}, Vr = {
  key: 1,
  class: "reevit-method-option__chevron"
}, _r = /* @__PURE__ */ re({
  __name: "PaymentMethodSelector",
  props: {
    methods: {},
    selected: {},
    provider: {},
    layout: {},
    showLabel: { type: Boolean },
    disabled: { type: Boolean },
    country: {},
    selectedTheme: {}
  },
  emits: ["select"],
  setup(e, { emit: A }) {
    const n = e, o = v(() => n.showLabel !== !1), t = A, a = v(() => (n.layout || "list") === "grid"), l = v(() => (n.country || "GH").toUpperCase()), u = {
      card: {
        name: "Card",
        icon: "💳"
      },
      mobile_money: {
        name: "Mobile Money",
        icon: "📱"
      },
      bank_transfer: {
        name: "Bank Transfer",
        icon: "🏦"
      },
      apple_pay: {
        name: "Apple Pay",
        icon: "🍎"
      },
      google_pay: {
        name: "Google Pay",
        icon: "🤖"
      }
    }, m = (g) => {
      const h = l.value;
      return g === "mobile_money" ? {
        GH: "MTN, Telecel, AirtelTigo Money",
        KE: "M-Pesa, Airtel Money",
        NG: "MTN MoMo, Airtel Money",
        ZA: "Mobile Money"
      }[h] || "Mobile Money" : g === "card" ? "Pay with Visa, Mastercard, or other cards" : g === "bank_transfer" ? "Pay directly from your bank account" : g === "apple_pay" ? "Pay with Apple Pay" : g === "google_pay" ? "Pay with Google Pay" : "";
    }, E = (g) => {
      const h = l.value, f = {
        visa: It,
        mastercard: Ct,
        apple_pay: wt,
        google_pay: ft,
        mtn: fA,
        telecel: vt,
        airteltigo: Et,
        mpesa: Qt
      };
      return g === "card" ? [f.visa, f.mastercard] : g === "apple_pay" ? [f.apple_pay] : g === "google_pay" ? [f.google_pay] : g === "mobile_money" ? h === "GH" ? [f.mtn, f.telecel, f.airteltigo] : h === "KE" ? [f.mpesa] : h === "NG" ? [f.mtn] : [f.mtn] : [];
    }, d = v(() => {
      if (n.selectedTheme?.backgroundColor)
        return { backgroundColor: n.selectedTheme.backgroundColor };
    }), i = (g) => {
      const h = {
        animationDelay: `${g * 0.05}s`
      };
      return n.selectedTheme?.borderColor && (h.borderBottomColor = n.selectedTheme.borderColor), h;
    }, w = v(() => [
      {
        id: "card",
        name: u.card.name,
        icon: u.card.icon
      },
      {
        id: "mobile_money",
        name: u.mobile_money.name,
        icon: u.mobile_money.icon
      },
      {
        id: "bank_transfer",
        name: u.bank_transfer.name,
        icon: u.bank_transfer.icon
      },
      {
        id: "apple_pay",
        name: u.apple_pay.name,
        icon: u.apple_pay.icon
      },
      {
        id: "google_pay",
        name: u.google_pay.name,
        icon: u.google_pay.icon
      }
    ].filter((g) => n.methods.includes(g.id)).map((g) => ({
      ...g,
      description: m(g.id),
      logos: E(g.id)
    })));
    return (g, h) => (c(), C("div", {
      class: Qe(["reevit-method-selector", { "reevit-method-selector--grid": a.value }])
    }, [
      o.value ? (c(), C("div", jr, "Select payment method")) : x("", !0),
      r("div", {
        class: Qe(["reevit-method-selector__options", a.value ? "reevit-method-selector__options--grid" : "reevit-method-selector__options--list"]),
        style: Ee(d.value)
      }, [
        (c(!0), C($, null, Me(w.value, (f, Q) => (c(), C("button", {
          key: f.id,
          type: "button",
          class: Qe(["reevit-method-option", [
            a.value ? "reevit-method-option--grid" : "reevit-method-option--list",
            { "reevit-method-option--selected": e.selected === f.id },
            n.disabled && "reevit-method-option--disabled"
          ]]),
          style: Ee(i(Q)),
          disabled: n.disabled,
          "aria-pressed": e.selected === f.id,
          onClick: (z) => t("select", f.id)
        }, [
          r("span", Jr, [
            f.logos.length ? (c(), C("span", qr, [
              (c(!0), C($, null, Me(f.logos.slice(0, 3), (z, F) => (c(), C("img", {
                key: `${f.id}-logo-${F}`,
                src: z,
                alt: "",
                class: "reevit-method-option__logo-img",
                loading: "lazy"
              }, null, 8, Wr))), 128))
            ])) : (c(), C("span", Kr, M(f.icon), 1))
          ]),
          r("div", Or, [
            r("span", {
              class: "reevit-method-option__label",
              style: Ee(n.selectedTheme?.textColor ? { color: n.selectedTheme.textColor } : void 0)
            }, M(f.name), 5),
            a.value ? x("", !0) : (c(), C("span", {
              key: 0,
              class: "reevit-method-option__description",
              style: Ee(n.selectedTheme?.descriptionColor ? { color: n.selectedTheme.descriptionColor } : void 0)
            }, M(f.description), 5))
          ]),
          a.value ? x("", !0) : (c(), C($, { key: 0 }, [
            e.selected === f.id ? (c(), C("span", Xr, [...h[0] || (h[0] = [
              r("svg", {
                width: "20",
                height: "20",
                viewBox: "0 0 24 24",
                fill: "none",
                stroke: "currentColor",
                "stroke-width": "3",
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
              }, [
                r("polyline", { points: "20 6 9 17 4 12" })
              ], -1)
            ])])) : (c(), C("span", Vr, [...h[1] || (h[1] = [
              r("svg", {
                width: "16",
                height: "16",
                viewBox: "0 0 24 24",
                fill: "none",
                stroke: "currentColor",
                "stroke-width": "2.5",
                "stroke-linecap": "round",
                "stroke-linejoin": "round"
              }, [
                r("polyline", { points: "9 18 15 12 9 6" })
              ], -1)
            ])]))
          ], 64))
        ], 14, Hr))), 128))
      ], 6)
    ], 2));
  }
}), $r = "data:image/png;base64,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", es = { class: "reevit-psp-selector" }, As = { class: "reevit-psp-selector__options" }, ts = ["disabled", "aria-expanded", "onClick"], ns = {
  class: "reevit-psp-option__logo",
  "aria-hidden": "true"
}, os = ["src"], as = {
  key: 1,
  class: "reevit-psp-option__logo-fallback"
}, rs = { class: "reevit-psp-option__content" }, ss = { class: "reevit-psp-option__name" }, is = { class: "reevit-psp-option__methods" }, ls = { class: "reevit-psp-methods" }, Bs = /* @__PURE__ */ re({
  __name: "ProviderSelector",
  props: {
    providers: {},
    selectedProvider: {},
    disabled: { type: Boolean },
    theme: {},
    selectedMethod: {},
    country: {}
  },
  emits: ["select", "methodSelect"],
  setup(e, { emit: A }) {
    const n = e, o = A, t = {
      paystack: bt,
      stripe: kt,
      flutterwave: Gt,
      hubtel: Yt,
      monnify: yt,
      mpesa: $r
    }, a = {
      card: "Card",
      mobile_money: "Mobile Money",
      bank_transfer: "Bank Transfer",
      apple_pay: "Apple Pay",
      google_pay: "Google Pay"
    }, l = (i) => i.length ? i.map((w) => a[w]).join(", ") : "Payment methods", u = (i, w) => i.toLowerCase().includes("hubtel") ? w.filter((g) => g === "card" || g === "mobile_money") : w, m = v(() => {
      if (n.theme)
        return {
          backgroundColor: n.theme.selectedBackgroundColor,
          textColor: n.theme.selectedTextColor,
          descriptionColor: n.theme.selectedDescriptionColor,
          borderColor: n.theme.selectedBorderColor
        };
    }), E = v(() => {
      if (n.theme?.selectedBorderColor)
        return { borderTop: `1px solid ${n.theme.selectedBorderColor}` };
    }), d = (i) => i.countries?.[0] || n.country || "GH";
    return (i, w) => (c(), C("div", es, [
      w[1] || (w[1] = r("div", { class: "reevit-psp-selector__label" }, "Select payment provider", -1)),
      r("div", As, [
        (c(!0), C($, null, Me(e.providers, (g) => (c(), C("div", {
          key: g.provider,
          class: "reevit-psp-accordion"
        }, [
          r("button", {
            type: "button",
            class: Qe(
              k(et)(
                "reevit-psp-option",
                e.selectedProvider === g.provider && "reevit-psp-option--selected",
                e.disabled && "reevit-psp-option--disabled"
              )
            ),
            disabled: e.disabled,
            "aria-expanded": e.selectedProvider === g.provider,
            onClick: (h) => o("select", g.provider)
          }, [
            r("span", ns, [
              t[g.provider] ? (c(), C("img", {
                key: 0,
                src: t[g.provider],
                alt: "",
                class: "reevit-psp-option__logo-img",
                loading: "lazy"
              }, null, 8, os)) : (c(), C("span", as, M(g.name.slice(0, 1).toUpperCase()), 1))
            ]),
            r("div", rs, [
              r("span", ss, "Pay with " + M(g.name), 1),
              r("span", is, M(l(u(g.provider, g.methods))), 1)
            ])
          ], 10, ts),
          e.selectedProvider === g.provider ? (c(), C("div", {
            key: 0,
            class: "reevit-psp-accordion__content reevit-animate-fade-in",
            style: Ee(E.value)
          }, [
            r("div", ls, [
              De(_r, {
                methods: u(g.provider, g.methods),
                selected: e.selectedMethod || null,
                provider: g.provider,
                "show-label": !1,
                layout: "list",
                disabled: e.disabled,
                country: d(g),
                "selected-theme": m.value,
                onSelect: w[0] || (w[0] = (h) => o("methodSelect", h))
              }, null, 8, ["methods", "selected", "provider", "disabled", "country", "selected-theme"])
            ]),
            Le(i.$slots, "method-content")
          ], 4)) : x("", !0)
        ]))), 128))
      ])
    ]));
  }
});
export {
  Un as CLIENT_SECRET_HEADER,
  qA as MobileMoneyForm,
  _r as PaymentMethodSelector,
  Bs as ProviderSelector,
  fs as ReevitAPIClient,
  hs as ReevitCheckout,
  Cs as cn,
  gs as confirmStripePayment,
  Hn as createDirectChargeClient,
  Qs as createReevitClient,
  Mt as createStripeInstance,
  vs as detectCountryFromCurrency,
  Is as detectNetwork,
  yr as flutterwaveTxRef,
  ps as formatAmount,
  Ds as formatPhone,
  pr as loadFlutterwaveScript,
  ms as loadHubtelScript,
  Mr as loadMonnifyScript,
  Ir as loadPaystackScript,
  Dr as loadStripeScript,
  br as openFlutterwaveModal,
  Yr as openHubtelPopup,
  kr as openMonnifyModal,
  Gr as openPaystackPopup,
  zn as useDirectBank,
  Tn as useDirectCharge,
  us as useReevit,
  Ms as validatePhone
};
