<script setup lang="ts">
/**
 * ConfirmingPanel
 * The provider said paid and the backend has not agreed yet. Shows the receipt that
 * is about to arrive as placeholders, and says so when the provider is slow. It never
 * shows progress: the checkout cannot know how far along the provider is.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { CONFIRMING_PHASES, SHIMMER_ROWS, confirmingCopy, type ConfirmingKind, type ConfirmingPhase } from '../utils/confirming';
import Scope from './Scope.vue';

const props = defineProps<{ provider: string; kind?: ConfirmingKind }>();

const phase = ref<ConfirmingPhase>('checking');
const copy = computed(() => confirmingCopy(phase.value, props.provider, props.kind));

let timers: Array<ReturnType<typeof setTimeout>> = [];
onMounted(() => {
  timers = CONFIRMING_PHASES.map(([next, ms]) => setTimeout(() => { phase.value = next; }, ms));
});
onBeforeUnmount(() => timers.forEach(clearTimeout));
</script>

<template>
  <Scope>
    <div class="reevit-confirming" data-reevit="confirming" :data-phase="phase">
      <div class="reevit-confirming-text">
        <h2 class="reevit-panel-title" tabindex="-1" data-reevit="panel-title">{{ copy.title }}</h2>
        <p class="reevit-text">{{ copy.message }}</p>
      </div>
      <div class="reevit-shimmer" aria-hidden="true">
        <div v-for="[left, right] in SHIMMER_ROWS" :key="left">
          <i :style="{ width: `${left}px` }" /><i :style="{ width: `${right}px` }" />
        </div>
      </div>
      <!-- The shell announces the first title; only later changes are announced here. -->
      <span class="reevit-sr" role="status">{{ phase === 'checking' || kind === 'charge' ? '' : `${copy.title}. ${copy.message}` }}</span>
    </div>
  </Scope>
</template>
