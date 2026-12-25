/**
 * useReevit composable
 * Core composable for managing Reevit checkout state in Vue 3
 */

import { ref, computed, readonly, watch, getCurrentScope, onScopeDispose } from 'vue';
import {
  ReevitAPIClient,
  createInitialState,
  reevitReducer,
  detectCountryFromCurrency,
  createIntentScope,
  matchesPaymentConfirmation,
  cacheIntentPromise,
  cacheIntentResponse,
  clearIntentCacheEntry,
  type ReevitCheckoutConfig,
  type CheckoutState,
  type PaymentMethod,
  type PaymentResult,
  type PaymentError,
  type PaymentIntent,
  type ReevitState,
  type ReevitAction,
  type PaymentIntentResponse,
  type CheckoutProviderOption,
  type PSPType,
  type ReevitTheme,
} from '@reevit/core';

import { CONFIRM_TIMETABLE_MS, isDefinitiveFailure, isPaymentFailure, pollPaymentStatus } from '../utils/pollPaymentStatus';
import type { CheckoutProvider, MethodOption } from '../types';
import { SDK_VERSION } from '../version';

const DEFAULT_PUBLIC_API_BASE_URL = 'https://api.reevit.io';

/**
 * After the provider reports success the backend can still say `pending` for a while
 * (webhooks and verification are slow). Keep asking, calmly, for up to two minutes.
 */
const CONFIRM_TIMEOUT_MS = 120_000;

/** `confirming`: the provider said paid, the backend has not agreed yet. `unconfirmed`: it still had not at the deadline. */
export type Confirmation = 'idle' | 'confirming' | 'unconfirmed';
/** The core states, plus the two the checkout reports while a paid provider payment is unconfirmed. */
export type ReevitStateChange = CheckoutState | 'confirming' | 'pending';

function buildPaymentLinkError(response: Response, data: any): PaymentError {
  return {
    code: data?.code || 'payment_link_error',
    message: data?.message || 'Payment link request failed',
    recoverable: true,
    details: {
      httpStatus: response.status,
      ...(data?.details || {}),
    },
  };
}

interface UseReevitOptions {
  config: ReevitCheckoutConfig;
  onSuccess?: (result: PaymentResult) => void;
  onError?: (error: PaymentError) => void;
  onClose?: () => void;
  onStateChange?: (state: ReevitStateChange) => void;
  apiBaseUrl?: string;
}

interface CheckoutSessionSelectionResponse {
  payment_intent: PaymentIntentResponse;
}

async function selectCheckoutSession(
  sessionSecret: string,
  method: PaymentMethod,
  provider: string,
  idempotencyKey: string,
  apiBaseUrl?: string,
  /** The payer's mobile money number, so the provider can push its prompt to it. */
  phone?: string,
  /** 0 for the first try, then 1, 2, 3 for retries (a fresh prompt each). */
  attempt?: number,
): Promise<{ data?: CheckoutSessionSelectionResponse; error?: PaymentError }> {
  const response = await fetch(
    `${apiBaseUrl || DEFAULT_PUBLIC_API_BASE_URL}/v1/checkout/sessions/${encodeURIComponent(sessionSecret)}/select`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
        'X-Reevit-Client': '@reevit/vue',
        'X-Reevit-Client-Version': SDK_VERSION,
      },
      body: JSON.stringify({
        method,
        provider,
        ...(phone ? { phone } : {}),
        ...(attempt ? { attempt } : {}),
      }),
    },
  );
  const responseData = await response.json().catch(() => ({}));
  if (!response.ok) {
    return {
      error: {
        code: responseData?.code || 'checkout_session_selection_error',
        message: responseData?.message || 'Checkout session selection failed',
        recoverable: response.status >= 500,
        details: {
          httpStatus: response.status,
          ...(responseData?.details || {}),
        },
      },
    };
  }

  return { data: responseData as CheckoutSessionSelectionResponse };
}

// FNV-1a, 128-bit parameters (RFC draft-eastlake-fnv): offset basis and prime.
const FNV_1A_128_OFFSET_BASIS = 0x6c62272e07bb014262b821756295c58dn;
const FNV_1A_128_PRIME = 0x0000000001000000000000000000013bn;
const FNV_1A_128_MASK = (1n << 128n) - 1n;

/**
 * 128-bit digest of a UTF-8 string, as 32 lowercase hex characters.
 *
 * Deliberately synchronous: `checkoutSelectionIdentity` is read on the
 * synchronous path of `initialize()`, before the in-flight intent promise is
 * registered, so two Continue clicks in the same tick both reach the cache.
 * Awaiting `crypto.subtle.digest` here would let both clicks slip past that
 * cache and send two selection requests.
 *
 * FNV-1a is not a cryptographic hash and is not used as one: the input already
 * travels to the same endpoint in the request URL, so the key reveals nothing
 * new. What matters is the output space — 2^128 instead of djb2's 2^32, which
 * collided at ~50% odds around 77k distinct selections inside the backend's
 * 24h idempotency window.
 */
function digest128Hex(value: string): string {
  const bytes = new TextEncoder().encode(value);
  let hash = FNV_1A_128_OFFSET_BASIS;

  for (let i = 0; i < bytes.length; i++) {
    hash ^= BigInt(bytes[i]);
    hash = (hash * FNV_1A_128_PRIME) & FNV_1A_128_MASK;
  }

  return hash.toString(16).padStart(32, '0');
}

/**
 * Stable identity for one (session, method, provider) selection.
 *
 * Determinism is intentional — re-selecting the same method on the same session
 * must replay the first selection rather than create a second one — so this must
 * never become a random UUID.
 */
export function checkoutSelectionIdentity(
  sessionSecret: string,
  method: PaymentMethod,
  provider: string,
  /** What else makes this selection distinct, such as the number and retry. Omit for the plain triple. */
  extra?: string,
): string {
  return `reevit_checkout_selection_${digest128Hex(`${sessionSecret}:${method}:${provider}${extra ? `:${extra}` : ''}`)}`;
}

/** Folds the payer's number and the retry into the idempotency scope without writing the number into a header. */
function selectionVariant(phone: string | undefined, attempt: number | undefined): string {
  return [phone ? `p${digest128Hex(phone)}` : '', attempt ? `a${attempt}` : ''].filter(Boolean).join(':');
}

/**
 * Maps PSP provider names from backend to PSP type
 */
function mapProviderToPsp(provider: string): PSPType {
  const providerLower = provider.toLowerCase();
  if (providerLower.includes('paystack')) return 'paystack';
  if (providerLower.includes('hubtel')) return 'hubtel';
  if (providerLower.includes('flutterwave')) return 'flutterwave';
  if (providerLower.includes('stripe')) return 'stripe';
  if (providerLower.includes('monnify')) return 'monnify';
  if (providerLower.includes('mpesa') || providerLower.includes('m-pesa')) return 'mpesa';
  return 'paystack';
}

function normalizeProviderMethod(method: string): PaymentMethod | null {
  const normalized = method.toLowerCase().trim();
  if (normalized === 'card') return 'card';
  if (normalized === 'mobile_money' || normalized === 'momo' || normalized === 'mobilemoney') {
    return 'mobile_money';
  }
  if (normalized === 'bank' || normalized === 'bank_transfer' || normalized === 'transfer') {
    return 'bank_transfer';
  }
  return null;
}

interface RawMethodOption {
  method: string;
  flow?: string;
  networks?: string[];
  needs?: string[];
  voucher_networks?: string[];
}

function mapMethodOptions(options?: RawMethodOption[]): MethodOption[] | undefined {
  if (!options) return undefined;
  return options
    .map((option) => {
      const method = normalizeProviderMethod(option.method);
      if (!method) return null;
      return {
        method,
        // Anything the server does not call `direct` is the provider's own window.
        flow: option.flow === 'direct' ? 'direct' : 'hosted',
        networks: (option.networks ?? []).map((n) => n.toLowerCase()),
        needs: option.needs ?? [],
        voucherNetworks: (option.voucher_networks ?? []).map((n) => n.toLowerCase()),
      } as MethodOption;
    })
    .filter(Boolean) as MethodOption[];
}

function mapAvailableProviders(
  providers?: Array<{ provider: string; name: string; methods: string[]; countries?: string[]; method_options?: RawMethodOption[] }>
): CheckoutProvider[] | undefined {
  if (!providers || providers.length === 0) return undefined;

  return providers
    .map((provider) => {
      const methods = provider.methods
        .map((method) => normalizeProviderMethod(method))
        .filter(Boolean) as PaymentMethod[];

      return {
        provider: provider.provider,
        name: provider.name,
        methods,
        countries: provider.countries,
        methodOptions: mapMethodOptions(provider.method_options),
      };
    })
    .filter((provider) => provider.methods.length > 0);
}

function normalizeBranding(branding?: Record<string, unknown>): ReevitTheme {
  if (!branding) {
    return {};
  }

  const raw = branding as Record<string, unknown>;
  const theme: Record<string, unknown> = { ...raw };
  const getString = (value: unknown) => (typeof value === 'string' ? value : undefined);
  const getBoolean = (value: unknown) => (typeof value === 'boolean' ? value : undefined);

  const setIf = (key: string, value: unknown) => {
    if (value !== undefined) {
      theme[key] = value;
    }
  };

  setIf('logoUrl', getString(raw.logoUrl ?? raw.logo_url));
  setIf('companyName', getString(raw.companyName ?? raw.company_name));
  setIf('primaryColor', getString(raw.primaryColor ?? raw.primary_color));
  setIf('primaryForegroundColor', getString(raw.primaryForegroundColor ?? raw.primary_foreground_color));
  setIf('backgroundColor', getString(raw.backgroundColor ?? raw.background_color));
  setIf('surfaceColor', getString(raw.surfaceColor ?? raw.surface_color));
  setIf('textColor', getString(raw.textColor ?? raw.text_color));
  setIf('mutedTextColor', getString(raw.mutedTextColor ?? raw.muted_text_color));
  setIf('borderRadius', getString(raw.borderRadius ?? raw.border_radius));
  setIf('fontFamily', getString(raw.fontFamily ?? raw.font_family));
  setIf('darkMode', getBoolean(raw.darkMode ?? raw.dark_mode));
  setIf('pspSelectorBgColor', getString(raw.pspSelectorBgColor ?? raw.psp_selector_bg_color));
  setIf('pspSelectorTextColor', getString(raw.pspSelectorTextColor ?? raw.psp_selector_text_color));
  setIf('pspSelectorBorderColor', getString(raw.pspSelectorBorderColor ?? raw.psp_selector_border_color));
  setIf('pspSelectorUseBorder', getBoolean(raw.pspSelectorUseBorder ?? raw.psp_selector_use_border));
  setIf('selectedBackgroundColor', getString(raw.selectedBackgroundColor ?? raw.selected_background_color));
  setIf('selectedTextColor', getString(raw.selectedTextColor ?? raw.selected_text_color));
  setIf('selectedDescriptionColor', getString(raw.selectedDescriptionColor ?? raw.selected_description_color));
  setIf('selectedBorderColor', getString(raw.selectedBorderColor ?? raw.selected_border_color));

  return theme as ReevitTheme;
}

/**
 * Maps backend response to PaymentIntent
 */
function mapToPaymentIntent(
  response: PaymentIntentResponse,
  config: ReevitCheckoutConfig
): PaymentIntent {
  return {
    id: response.id,
    clientSecret: response.client_secret,
    pspPublicKey: response.psp_public_key,
    pspCredentials: response.psp_credentials,
    amount: response.amount,
    currency: response.currency,
    status: response.status as PaymentIntent['status'],
    recommendedPsp: mapProviderToPsp(response.provider),
    availableMethods: config.paymentMethods || ['card', 'mobile_money'],
    providerRefId: response.provider_ref_id,
    reference: response.reference || response.provider_ref_id || config.reference || response.id,
    orgId: response.org_id,
    connectionId: response.connection_id,
    provider: response.provider,
    feeAmount: response.fee_amount,
    feeCurrency: response.fee_currency,
    netAmount: response.net_amount,
    metadata: config.metadata,
    availableProviders: mapAvailableProviders(response.available_psps),
    branding: normalizeBranding(response.branding as Record<string, unknown> | undefined),
  };
}

export function useReevit(options: UseReevitOptions) {
  const { completeDirectPayment: _internal, ...checkout } = useCheckout(options);
  return {
    ...checkout,
    /** @deprecated Use processPayment. Client results still require confirmation. */
    completePayment(result: PaymentResult) {
      const intent = checkout.paymentIntent.value;
      if (!intent || result.status !== 'success' ||
          !matchesPaymentConfirmation(intent, { ...result, id: result.paymentId })) return;
      return checkout.processPayment({ ...result });
    },
  };
}

// The widget's direct screens already verified a server attempt. Their completion
// action is intentionally absent from the public composable.
export function useCheckout(options: UseReevitOptions) {
  const scope = createIntentScope();
  const retired = new Set<string>();
  const completed = new Set<string>();
  let disposed = false;
  const { config, onSuccess, onError, onClose, onStateChange, apiBaseUrl } = options;

  // Reactive state
  const state = ref<ReevitState>(createInitialState());
  const initRequestId = ref(0);

  // Guard against duplicate initialize() calls
  const initializing = ref(false);
  const currentIntentKey = ref<string | null>(null);

  // Handle initial intent if provided
  if (config.initialPaymentIntent) {
    const initialIntent = config.initialPaymentIntent as PaymentIntent;
    state.value = {
      ...state.value,
      status: 'ready',
      paymentIntent: initialIntent,
      selectedMethod:
        initialIntent.availableMethods?.length === 1
          ? initialIntent.availableMethods[0]
          : null,
    };
    initializing.value = true;
    currentIntentKey.value = `initial:${initialIntent.id}`;
  }

  // API client
  const apiClient = new ReevitAPIClient({
    publicKey: config.publicKey,
    baseUrl: apiBaseUrl,
  });

  // Dispatch action to update state
  const dispatch = (action: ReevitAction) => {
    state.value = reevitReducer(state.value, action);
  };

  // Watch for state changes
  watch(
    () => state.value.status,
    (newStatus) => {
      onStateChange?.(newStatus);
    }
  );

  // Initialize payment intent
  const initialize = async (
    method?: PaymentMethod,
    options?: {
      preferredProvider?: string;
      allowedProviders?: string[];
      /** The payer's mobile money number. The provider pushes its prompt to it. */
      phone?: string;
      /** 0 for the first try; a retry after a failed prompt passes 1, 2, 3 to get a fresh intent. */
      attempt?: number;
    }
  ): Promise<PaymentIntent | undefined> => {
    if (config.initialPaymentIntent) {
      return config.initialPaymentIntent as PaymentIntent;
    }

    let requestId = 0;
    let intentKey: string | null = null;

    try {
      const country = detectCountryFromCurrency(config.currency || 'GHS');
      const defaultMethod =
        config.paymentMethods && config.paymentMethods.length === 1
          ? config.paymentMethods[0]
          : undefined;
      const paymentMethod = method ?? defaultMethod;

      // A session selection gets its own identity so re-selecting the same method replays the first selection.
      const buyerPhone = options?.phone || undefined;
      const attempt = options?.attempt || 0;
      const variant = selectionVariant(buyerPhone, attempt);
      const selectionScope = [
        paymentMethod,
        options?.preferredProvider,
        ...(options?.allowedProviders ? [...options.allowedProviders].sort() : []),
        variant,
      ].filter(Boolean).join(':');
      const selectionProvider = options?.preferredProvider || options?.allowedProviders?.[0];
      const selectionIdempotencyKey = config.sessionSecret && paymentMethod && selectionProvider
        ? checkoutSelectionIdentity(config.sessionSecret, paymentMethod, selectionProvider, variant)
        : undefined;
      const identityConfig = selectionScope
        ? {
            ...config,
            phone: buyerPhone ?? config.phone,
            idempotencyKey: config.idempotencyKey
              ? `${config.idempotencyKey}:${selectionScope}`
              : selectionIdempotencyKey,
            // Only the intent cache key reads this (a retry must not reuse the failed intent);
            // createPaymentIntent never sends customFields.
            ...(attempt ? { customFields: { ...config.customFields, reevit_attempt: attempt } } : {}),
          }
        : config;

      const identity = scope.resolve({
        config: identityConfig,
        method: paymentMethod,
        preferredProvider: options?.preferredProvider,
        allowedProviders: options?.allowedProviders,
        publicKey: config.publicKey,
      });
      const { idempotencyKey, reference, cacheEntry } = identity;
      intentKey = idempotencyKey;

      if (currentIntentKey.value === idempotencyKey && state.value.status !== 'loading' && state.value.paymentIntent) {
        return state.value.paymentIntent;
      }

      settleController?.abort();
      confirmation.value = 'idle';
      currentIntentKey.value = idempotencyKey;
      initializing.value = true;
      requestId = ++initRequestId.value;

      if (state.value.status !== 'loading') {
        dispatch({ type: 'INIT_START' });
      }

      const requestIntent = async (): Promise<PaymentIntentResponse> => {
        if (config.sessionSecret) {
          const result = paymentMethod && selectionProvider
            ? await selectCheckoutSession(
                config.sessionSecret,
                paymentMethod,
                selectionProvider,
                idempotencyKey,
                apiBaseUrl,
                buyerPhone,
                attempt,
              )
            : await apiClient.getCheckoutSession(config.sessionSecret);

          if (result.error) {
            throw result.error;
          }

          if (!result.data) {
            throw {
              code: 'INIT_FAILED',
              message: 'No checkout session data received from API',
              recoverable: true,
            } as PaymentError;
          }

          return result.data.payment_intent;
        }

        if (config.paymentLinkCode) {
          const response = await fetch(
            `${apiBaseUrl || DEFAULT_PUBLIC_API_BASE_URL}/v1/pay/${config.paymentLinkCode}/pay`,
            {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Idempotency-Key': idempotencyKey,
              },
              body: JSON.stringify({
                amount: config.amount,
                email: config.email || '',
                name: config.customerName || '',
                phone: buyerPhone ?? config.phone ?? '',
                method: paymentMethod,
                country,
                provider: options?.preferredProvider || options?.allowedProviders?.[0],
                custom_fields: config.customFields,
              }),
            }
          );

          const responseData = await response.json().catch(() => ({}));
          if (!response.ok) {
            throw buildPaymentLinkError(response, responseData);
          }
          return responseData as PaymentIntentResponse;
        }

        const result = await apiClient.createPaymentIntent(
          { ...identityConfig, reference, idempotencyKey },
          paymentMethod,
          country,
          {
            preferredProviders: options?.preferredProvider ? [options.preferredProvider] : undefined,
            allowedProviders: options?.allowedProviders,
          }
        );

        if (result.error) {
          throw result.error;
        }

        if (!result.data) {
          throw {
            code: 'INIT_FAILED',
            message: 'No data received from API',
            recoverable: true,
          } as PaymentError;
        }

        return result.data;
      };

      let data: PaymentIntentResponse;
      if (cacheEntry?.response) {
        data = cacheEntry.response;
      } else {
        let intentPromise = cacheEntry?.promise;
        if (!intentPromise) {
          intentPromise = requestIntent();
          cacheIntentPromise(idempotencyKey, intentPromise);
        }
        data = await intentPromise;
        cacheIntentResponse(idempotencyKey, data);
      }

      if (requestId !== initRequestId.value) {
        return;
      }

      const paymentIntent = mapToPaymentIntent(data, { ...config, reference, idempotencyKey });
      dispatch({ type: 'INIT_SUCCESS', payload: paymentIntent });
      // Don't reset initializing here - once initialized, stay initialized until reset()
      return paymentIntent;
    } catch (err) {
      if (intentKey) {
        clearIntentCacheEntry(intentKey);
      }
      if (requestId !== initRequestId.value) {
        return;
      }
      const error: PaymentError = typeof err === 'object' && err !== null && 'code' in err && 'message' in err
        ? (err as PaymentError)
        : {
          code: 'INIT_FAILED',
          message: err instanceof Error ? err.message : 'Failed to initialize checkout',
          recoverable: true,
          originalError: err,
        };
      dispatch({ type: 'INIT_ERROR', payload: error });
      onError?.(error);
      initializing.value = false;
    }
  };

  // Select payment method
  const selectMethod = (method: PaymentMethod) => {
    dispatch({ type: 'SELECT_METHOD', payload: method });
  };

  // Settling a provider's "success" can outlive the component; stop on dispose, reset or close.
  let settleController: AbortController | null = null;
  const confirmation = ref<Confirmation>('idle');
  if (getCurrentScope()) onScopeDispose(() => {
    disposed = true;
    ++initRequestId.value;
    settleController?.abort();
  });

  const completeDirectPayment = (result: PaymentResult) => {
    if (disposed || retired.has(result.paymentId) || completed.has(result.paymentId) || state.value.status === 'closed') return;
    completed.add(result.paymentId);
    settleController?.abort();
    confirmation.value = 'idle';
    scope.finish();
    dispatch({ type: 'PROCESS_SUCCESS', payload: result });
    // A merchant callback exception is not a payment failure.
    try {
      onSuccess?.(result);
    } catch (error) {
      console.error('[Reevit] onSuccess threw', error);
    }
  };

  // Process payment after a PSP reports success.
  // The backend decides: only `succeeded` is a paid payment. A provider can say
  // "done" before its webhook lands. While the backend says pending the buyer sees
  // a calm "Confirming" state with no retry (they may already have been debited),
  // and the payment is never reported as success until it has succeeded.
  const processPayment = async (paymentData: Record<string, unknown>) => {
    const intent = state.value.paymentIntent;
    const method = state.value.selectedMethod;
    if (disposed || !intent || !method || retired.has(intent.id) || completed.has(intent.id) ||
        state.value.status === 'loading' || state.value.status === 'closed' ||
        confirmation.value !== 'idle') {
      return;
    }

    confirmation.value = 'confirming';
    dispatch({ type: 'PROCESS_START' });
    settleController?.abort();
    const controller = new AbortController();
    settleController = controller;

    const fail = (error: PaymentError) => {
      confirmation.value = 'idle';
      dispatch({ type: 'PROCESS_ERROR', payload: error });
      onError?.(error);
    };

    try {
      // Use the public confirm endpoint if a client secret is available
      const confirm = async () => {
        try {
          const response = await (intent.clientSecret
            ? apiClient.confirmPaymentIntent(intent.id, intent.clientSecret)
            : apiClient.confirmPayment(intent.id));
          if (response.data && (typeof response.data.status !== 'string' || !matchesPaymentConfirmation(intent, response.data))) {
            return { data: undefined, error: undefined };
          }
          return response;
        } catch {
          return { error: { code: 'network_error', message: 'Could not reach Reevit.', recoverable: true } as PaymentError };
        }
      };

      const firstCheckAt = Date.now();
      const first = await confirm();
      if (controller.signal.aborted) return;

      // The backend saying outright that the payment failed is a failure. Anything
      // else (network, timeout, 5xx, 429, junk) says nothing: the buyer may already
      // be debited, so keep confirming instead of offering a retry.
      if (first.error && isDefinitiveFailure(first.error)) {
        fail(first.error);
        return;
      }

      let confirmed = first.data;
      if (first.error || (confirmed?.status !== 'succeeded' && !isPaymentFailure(confirmed?.status))) {
        onStateChange?.('confirming');
        const settled = await pollPaymentStatus({
          check: confirm,
          signal: controller.signal,
          timetableMs: CONFIRM_TIMETABLE_MS,
          startedAt: firstCheckAt,
          timeoutMs: CONFIRM_TIMEOUT_MS,
        });
        if (controller.signal.aborted || settled.kind === 'aborted') return;
        if (settled.kind === 'timeout') {
          // Not failed, not paid: leave it to the webhook. No retry, no onError, no onSuccess.
          confirmation.value = 'unconfirmed';
          onStateChange?.('pending');
          return;
        }
        confirmed = settled.data;
      }

      if (confirmed?.status !== 'succeeded') {
        fail({
          code: 'PAYMENT_FAILED',
          message: 'The payment was not completed. Please try again.',
          recoverable: true,
        });
        return;
      }

      const result: PaymentResult = {
        paymentId: intent.id,
        reference: (paymentData.reference as string) ||
          (intent as PaymentIntent).reference ||
          (intent.metadata?.reference as string) || '',
        amount: intent.amount,
        currency: intent.currency,
        paymentMethod: method,
        psp: intent.recommendedPsp,
        pspReference: confirmed.provider_ref_id || (paymentData.pspReference as string) || '',
        status: 'success',
        metadata: { ...paymentData, backend_status: confirmed?.status },
      };

      completeDirectPayment(result);
    } catch (err) {
      fail({
        code: 'PAYMENT_FAILED',
        message: err instanceof Error ? err.message : 'Payment failed',
        recoverable: true,
        originalError: err,
      });
    }
  };

  // Handle PSP success
  const handlePspSuccess = async (pspData: Record<string, unknown>) => {
    await processPayment(pspData);
  };

  // Handle PSP error
  const handlePspError = (error: PaymentError) => {
    if (disposed || retired.has(state.value.paymentIntent?.id ?? '') || confirmation.value !== 'idle' || state.value.status === 'closed' || state.value.status === 'success') return;
    dispatch({ type: 'PROCESS_ERROR', payload: error });
    onError?.(error);
  };

  // Retire the attempt synchronously. A slow cancellation must never close a newer checkout.
  const endCheckout = async (action: 'RESET' | 'CLOSE') => {
    if (disposed || state.value.status === 'closed') return;
    const id = state.value.paymentIntent?.id;
    const cancel = id && !retired.has(id) && !completed.has(id)
      && state.value.status !== 'success' && confirmation.value === 'idle';
    if (id) retired.add(id);
    initRequestId.value += 1;
    settleController?.abort();
    scope.finish();
    confirmation.value = 'idle';
    initializing.value = false;
    currentIntentKey.value = null;
    dispatch({ type: action });
    const pending = cancel ? apiClient.cancelPaymentIntent(id).catch(() => undefined) : undefined;
    if (action === 'CLOSE') onClose?.();
    await pending;
  };

  const reset = () => endCheckout('RESET');
  const close = () => endCheckout('CLOSE');

  // Computed properties
  const status = computed(() => state.value.status);
  const paymentIntent = computed<PaymentIntent | null>(() => state.value.paymentIntent);
  const selectedMethod = computed(() => state.value.selectedMethod);
  const error = computed(() => state.value.error);
  const result = computed(() => state.value.result);
  const isLoading = computed(() =>
    state.value.status === 'loading' || state.value.status === 'processing'
  );
  const isReady = computed(() =>
    state.value.status === 'ready' ||
    state.value.status === 'method_selected' ||
    state.value.status === 'processing'
  );
  const isComplete = computed(() => state.value.status === 'success');
  const canRetry = computed(() => state.value.error?.recoverable ?? false);

  return {
    // State (readonly refs)
    status: readonly(status),
    paymentIntent: readonly(paymentIntent),
    selectedMethod: readonly(selectedMethod),
    error: readonly(error),
    result: readonly(result),
    confirmation: readonly(confirmation),

    // Actions
    initialize,
    selectMethod,
    processPayment,
    completeDirectPayment,
    handlePspSuccess,
    handlePspError,
    reset,
    close,

    // Computed
    isLoading: readonly(isLoading),
    isReady: readonly(isReady),
    isComplete: readonly(isComplete),
    canRetry: readonly(canRetry),
  };
}
