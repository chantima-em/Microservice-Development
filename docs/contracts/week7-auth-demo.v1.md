# Week 7 Authentication Demo Contract
Status: PROPOSED — local teaching fixture only

Endpoint: `GET /api/v1/week7/demo/resources`

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี cookie | ไม่มี | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า, error ภายในระบบ |
| `demo_session=unknown` | ไม่มี | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า, ข้อมูล session อื่น |
| `demo_session=week7-test-buyer` | `buyer-01` / `buyer` | `200` | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูลหน้า admin, รายการ session ทั้งหมด |
| `demo_session=week7-test-admin` | `admin-01` / `admin` | `200` | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | session id ของคนอื่น |

Endpoint: `GET /api/v1/week7/demo/admin/audit`

| Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน |
| --- | --- | --- | --- | --- |
| ไม่มี cookie | ไม่มี | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล audit, `allowed: true` |
| `demo_session=unknown` | ไม่มี | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล audit, `allowed: true` |
| `demo_session=week7-test-buyer` | `buyer-01` / `buyer` | `403` | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล audit, `allowed: true` |
| `demo_session=week7-test-admin` | `admin-01` / `admin` | `200` | `{"data":{"allowed":true}}` | session id ของคนอื่น, ข้อมูลนอก route นี้ |

**ข้อจำกัด: เป็นข้อเสนอสำหรับ demo เท่านั้นยังไม่ได้รับรองใช้ session จำลองที่เดาได้ไม่ใช่ระบบ login จริงและยังไม่ส่งให้วิชา Web ใช้งาน
status และ body เป็นผลที่คาด ยังไม่ใช่ผลรันจริง