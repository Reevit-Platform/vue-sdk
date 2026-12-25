<script setup lang="ts">
/**
 * WaitingPanel
 * Every short wait in the checkout, drawn as the screen that comes next: the method
 * list, the provider's window, the card fields, the bank account, the phone prompt.
 * It says so when the wait runs long, and never shows progress it does not know.
 */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { WAITING_ROWS, WAITING_SLOW_MS, waitingSlow, waitingTitle, type WaitingKind } from '../utils/waiting';
import Scope from './Scope.vue';

const props = withDefaults(
  defineProps<{
    kind: WaitingKind;
    /** Provider name, for `window` and `card`. */
    provider?: string;
    /** Provider mark, for `window`. */
    logo?: string;
    /** The provider's window is up, so the wait is now the buyer's and is never "slow". */
    opened?: boolean;
    amountText?: string;
    /** The bank details will include an account name. */
    accountName?: boolean;
  }>(),
  { provider: '' }
);

const slow = ref(false);
const title = computed(() => waitingTitle(props.kind, props.provider, props.opened));
const late = computed(() => (slow.value ? waitingSlow(props.kind, props.provider) : ''));

let timer: ReturnType<typeof setTimeout> | undefined;
watch(
  () => [props.kind, props.opened],
  () => {
    clearTimeout(timer);
    slow.value = false;
    if (!props.opened) timer = setTimeout(() => { slow.value = true; }, WAITING_SLOW_MS);
  },
  { immediate: true }
);
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <Scope>
    <div class="reevit-waiting" data-reevit="waiting" :data-kind="kind" :data-slow="slow ? '' : undefined">
      <template v-if="kind === 'list'">
        <h2 class="reevit-sr" tabindex="-1" data-reevit="panel-title">{{ title }}</h2>
        <ul class="reevit-list-ph reevit-sweep" aria-hidden="true">
          <li v-for="[label, marks] in WAITING_ROWS" :key="label">
            <i class="reevit-ph" :style="{ width: `${label}px` }" />
            <span><i v-for="n in marks" :key="n" class="reevit-ph" /></span>
          </li>
        </ul>
      </template>
      <div v-else-if="kind === 'window'" class="reevit-window">
        <p data-reevit="status" role="status"><img v-if="logo" :src="logo" alt="" />{{ late || title }}</p>
        <div class="reevit-sweep" aria-hidden="true"><i class="reevit-ph" /><i class="reevit-ph" /><i class="reevit-ph" /></div>
      </div>
      <div v-else-if="kind === 'card'" aria-hidden="true">
        <div class="reevit-card-ph">
          <div v-for="label in ['Card number', 'Expiry', 'CVC']" :key="label" class="reevit-field">
            <label>{{ label }}</label>
            <div class="reevit-sweep"><i class="reevit-ph" /></div>
          </div>
        </div>
        <button type="button" class="reevit-cta" disabled>Pay {{ amountText }}</button>
      </div>
      <ul v-else-if="kind === 'bank'" class="reevit-bank" aria-hidden="true">
        <li>
          <div class="reevit-bank-cell"><small>Bank</small><div class="reevit-sweep"><i class="reevit-ph" style="width: 92px" /></div></div>
        </li>
        <li>
          <div class="reevit-bank-cell"><small>Account number</small><div class="reevit-sweep"><i class="reevit-ph" style="width: 128px" /></div></div>
          <span class="reevit-copy-ph reevit-sweep"><i class="reevit-ph" /></span>
        </li>
        <li v-if="accountName">
          <div class="reevit-bank-cell"><small>Account name</small><div class="reevit-sweep"><i class="reevit-ph" style="width: 150px" /></div></div>
        </li>
        <li>
          <div class="reevit-bank-cell"><small>Amount</small><span class="reevit-bank-value reevit-mono">{{ amountText }}</span></div>
        </li>
      </ul>
      <template v-else>
        <h2 class="reevit-panel-title" tabindex="-1" data-reevit="panel-title">{{ title }}</h2>
        <div class="reevit-bar reevit-bar--run" aria-hidden="true"><i /></div>
      </template>
      <div v-if="kind !== 'window'" role="status"><p v-if="late" class="reevit-text">{{ late }}</p></div>
    </div>
  </Scope>
</template>
