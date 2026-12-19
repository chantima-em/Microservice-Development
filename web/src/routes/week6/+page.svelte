<script lang="ts">
  import ResourceList from "../../lib/week6/ResourceList.svelte";
  import { isResourceList, type Resource } from "../../lib/week6/resource";

  type LoadState = "idle" | "loading" | "ready" | "empty" | "error";

  const resourcesUrl = "/week6/resources.json";

  let status = $state<LoadState>("idle");
  let items = $state.raw<Resource[]>([]);
  let errorMessage = $state("");

  async function loadResources(): Promise<void> {
    status = "loading";
    errorMessage = "";

    try {
      const response = await fetch(resourcesUrl);
      if (!response.ok) {
        items = [];
        status = "error";
        errorMessage = "HTTP error: " + response.status;
        return;
      }

      const payload: unknown = await response.json();
      if (!isResourceList(payload)) {
        items = [];
        status = "error";
        errorMessage = "ข้อมูล JSON ไม่ตรงตามรูปแบบ Resource";
        return;
      }

      items = payload;
      status = payload.length === 0 ? "empty" : "ready";
    } catch {
      items = [];
      status = "error";
      errorMessage = "ไม่สามารถเชื่อมต่อหรืออ่าน JSON ได้";
    }
  }
</script>

<svelte:head>
  <title>Week 6 — Resource List</title>
</svelte:head>

<main class="mx-auto max-w-3xl px-6 py-10">
  <h1 class="text-2xl font-bold text-slate-900">รายการทรัพยากร (Week 6)</h1>
  <p class="mt-2 text-sm text-slate-600">
    โหลดข้อมูลจาก Web-owned mock (<code>/week6/resources.json</code>) และตรวจชนิดข้อมูลก่อนแสดงผล
  </p>

  <div class="mt-6">
    <button
      type="button"
      class="rounded-lg bg-indigo-700 px-4 py-2 font-medium text-white hover:bg-indigo-800 disabled:opacity-60"
      onclick={loadResources}
      disabled={status === "loading"}
    >
      โหลดรายการ
    </button>
  </div>

  {#if status === "idle"}
    <p class="mt-4 text-slate-600" aria-live="polite">กดปุ่มเพื่อโหลดรายการ</p>
  {:else if status === "loading"}
    <p class="mt-4 text-slate-600" aria-live="polite">กำลังโหลดรายการ...</p>
  {:else if status === "error"}
    <p class="mt-4 font-medium text-red-700" role="alert">{errorMessage}</p>
  {:else}
    <ResourceList {items} emptyText="ไม่มีรายการใน mock" />
  {/if}
</main>
