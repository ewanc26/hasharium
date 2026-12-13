<!-- A small, dismissible card in the corner. Not a modal: the page stays usable. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { checkSupportOnVisit, turnOffSupport } from '#lib/support-notice.ts';

	let visible = $state(false);

	onMount(() => {
		visible = checkSupportOnVisit(localStorage);
	});

	function dismiss() {
		visible = false;
	}

	function dontShowAgain() {
		turnOffSupport(localStorage);
		visible = false;
	}
</script>

{#if visible}
	<aside class="support-card" aria-label="Support Hasharium">
		<p>
			Hasharium is free and open source. If it's useful to you, the support links are in the README under Support.
		</p>
		<div class="actions">
			<button type="button" onclick={dontShowAgain}>Don't show again</button>
			<button type="button" onclick={dismiss}>Dismiss</button>
		</div>
	</aside>
{/if}

<style>
	.support-card {
		position: fixed;
		right: 1rem;
		bottom: 1rem;
		z-index: 20;
		max-width: 20rem;
		padding: 0.9rem 1rem;
		border: 1px solid var(--line, #b8ae9a);
		border-radius: 0.5rem;
		background: var(--paper, #f7f3ea);
		color: var(--ink, #1f1d1a);
		font-size: 0.875rem;
		box-shadow: 0 6px 20px rgb(0 0 0 / 0.12);
	}
	.support-card p {
		margin: 0 0 0.6rem;
	}
	.actions {
		display: flex;
		justify-content: space-between;
		gap: 0.5rem;
	}
	button {
		font: inherit;
		background: none;
		border: 1px solid var(--line, #b8ae9a);
		border-radius: 0.35rem;
		padding: 0.25rem 0.6rem;
		color: inherit;
		cursor: pointer;
	}
</style>
