# Week 6 — Component Plan

**Group & Project Topic:** `beryl` — `mini-ecommerce` (Week 6 Resource List Exercise)  
**Status:** `PROPOSED`

---

## Page Outline & DOM Map

- **Page outline:** หัวข้อหน้า → ปุ่มโหลดรายการ → ข้อความสถานะ (`idle` / `loading` / `empty` / `error`) → รายการทรัพยากร
- **DOM map:**
  - `main`
    - `h1` (หัวข้อหน้า)
    - `button` (โหลดรายการ)
    - `p` (สถานะหรือข้อความแจ้งเตือน)
    - `ul` → `li` (รายการทรัพยากรแต่ละชิ้นจาก `ResourceList`)

---

## Parent / Child Responsibility

| Component | Path | Responsibility |
|---|---|---|
| Parent route | `web/src/routes/week6/+page.svelte` | เก็บ reactive `$state` (`status`, `items`, `errorMessage`), เรียก `fetch('/week6/resources.json')`, ตรวจ runtime schema ด้วย `isResourceList`, และส่ง props ให้ลูก |
| Preview route | `web/src/routes/week6-preview/+page.svelte` | ทดสอบแสดงผล `<ResourceList {items} />` กับข้อมูลตัวอย่างใน Action 2 |
| Child component | `web/src/lib/week6/ResourceList.svelte` | รับ props (`items`, `emptyText`) ผ่าน `$props()`, แสดงข้อความเมื่อว่าง หรือ render `{#each items as item (item.id)}` โดยไม่ทำ fetch เอง |

---

## Props & Reactive State

- **Props (`ResourceList.svelte`):**
  - `items: Resource[]`
  - `emptyText?: string`
- **State (`+page.svelte`):** `idle` → `loading` → `ready` | `empty` | `error`
  - `idle`: ยังไม่เริ่มโหลด
  - `loading`: กำลังโหลดข้อมูลจาก mock
  - `ready`: โหลดสำเร็จและมีรายการ (`items.length > 0`)
  - `empty`: โหลดสำเร็จแต่ `items.length === 0`
  - `error`: HTTP error (`!response.ok`), network failure, หรือข้อมูล JSON ไม่ผ่าน `isResourceList`
