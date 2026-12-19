<script lang="ts">
  import ResourceList from "../../lib/week6/ResourceList.svelte";
  import type { Resource } from "../../lib/week6/resource";

  const items: Resource[] = [
    {
      id: "res-01",
      code: "ADP-USB-C",
      name: "USB-C Adapter",
      isActive: true,
    },
    {
      id: "res-02",
      code: "CBL-HDMI-2M",
      name: "HDMI Cable",
      isActive: true,
    },
    {
      id: "res-03",
      code: "CHG-LEG-01",
      name: "Legacy Charger",
      isActive: false,
    },
  ];
</script>

<svelte:head>
  <title>Week 6 Preview — ResourceList</title>
</svelte:head>

<main class="mx-auto max-w-3xl px-6 py-10">
  <h1 class="text-2xl font-bold text-slate-900">Week 6 Preview — ResourceList Component</h1>
  <p class="mt-2 text-sm text-slate-600">
    หน้าทดสอบการส่ง props จาก Parent ไปยัง Child component
  </p>

  <ResourceList {items} />
</main>
