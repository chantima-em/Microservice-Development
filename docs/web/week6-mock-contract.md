# Web Week 6 mock — web-week6-resources.mock.v1

- **Owner:** Web Development
- **Source file:** `web/static/week6/resources.json`
- **URL ใน dev server:** `GET /week6/resources.json`
- **Fields (`Resource`):**
  - `id`: `string` (non-empty unique identifier used as `{#each}` key)
  - `code`: `string`
  - `name`: `string`
  - `isActive`: `boolean`
- **States & Responses:**
  - **Success (`200`):** JSON array ของ `Resource` (3 รายการใน fixture เริ่มต้น)
  - **Empty (`200`):** JSON array ว่าง `[]`
  - **HTTP error:** `response.ok` เป็น `false` เช่น `404`
  - **Network failure:** `fetch` reject (ไม่มี HTTP response)
  - **Invalid data:** JSON ไม่ใช่ array หรือ field ไม่ตรงชนิด (เช่น `isActive: "yes"`) — ถูกปฏิเสธโดย `isResourceList`
- **สถานะ:** Web-owned mock fixture สำหรับฝึก component, props, reactive state และการตรวจข้อมูลก่อนส่งให้ child component (ยังไม่ใช่ Microservice API integration)
