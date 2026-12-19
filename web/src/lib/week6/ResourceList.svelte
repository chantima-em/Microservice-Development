<script lang="ts">
  import type { Resource } from "./resource";

  type Props = {
    items: Resource[];
    emptyText?: string;
  };

  let { items, emptyText = "ยังไม่มีรายการ" }: Props = $props();
</script>

{#if items.length === 0}
  <p class="mt-4 text-slate-600">{emptyText}</p>
{:else}
  <ul class="mt-4 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
    {#each items as item (item.id)}
      <li class="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
        <div>
          <span class="font-mono text-sm font-semibold text-indigo-700">{item.code}</span>
          <span class="ml-2 font-medium text-slate-900">{item.name}</span>
        </div>
        <span
          class={[
            "rounded-full px-2.5 py-0.5 text-xs font-medium",
            item.isActive ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-700",
          ]}
        >
          {item.isActive ? "พร้อมใช้งาน" : "ปิดใช้งาน"}
        </span>
      </li>
    {/each}
  </ul>
{/if}
