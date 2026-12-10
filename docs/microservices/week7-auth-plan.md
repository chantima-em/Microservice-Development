# Week 7 Authentication Plan
สถานะ: PROPOSED — local teaching fixture only

| Endpoint | Cookie / session | ผู้ใช้ / role | Status ที่คาด | Response body ที่คาด | ข้อมูลที่ห้ามคืน | เหตุผล |
| --- | --- | --- | --- | --- | --- | --- |
| `GET /api/v1/week7/demo/resources` | ไม่มี cookie | ไม่มี | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า, error ภายในระบบ | ไม่ได้ส่ง cookie มา เลยยังยืนยันตัวตนไม่ได้ |
| `GET /api/v1/week7/demo/resources` | `demo_session=unknown` | ไม่มี | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | รายการสินค้า, ข้อมูล session อื่น | session id นี้ไม่มีอยู่ในระบบ |
| `GET /api/v1/week7/demo/resources` | `demo_session=week7-test-buyer` | `buyer-01` / `buyer` | `200` | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | ข้อมูลหน้า admin, รายการ session ทั้งหมด | มี session ของ `buyer` แล้ว อ่านรายการนี้ได้ |
| `GET /api/v1/week7/demo/resources` | `demo_session=week7-test-admin` | `admin-01` / `admin` | `200` | `{"data":[{"id":"res-201","code":"ADP-USB-C-01","name":"USB-C Adapter"},{"id":"res-202","code":"KBD-WL-02","name":"Wireless Keyboard"}]}` | session id ของคนอื่น | มี session ของ `admin` อ่านรายการนี้ได้ |
| `GET /api/v1/week7/demo/admin/audit` | ไม่มี cookie | ไม่มี | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล audit, `allowed: true` | ยังไม่ได้ส่ง cookie ล็อกอิน |
| `GET /api/v1/week7/demo/admin/audit` | `demo_session=unknown` | ไม่มี | `401` | `{"error":{"code":"UNAUTHENTICATED"}}` | ข้อมูล audit, `allowed: true` | cookie ที่ส่งมาไม่ตรงกับ session ไหนเลย |
| `GET /api/v1/week7/demo/admin/audit` | `demo_session=week7-test-buyer` | `buyer-01` / `buyer` | `403` | `{"error":{"code":"FORBIDDEN"}}` | ข้อมูล audit, `allowed: true` | ล็อกอินแล้วแต่เป็น `buyer` ไม่ใช่ `admin` เลยเข้า route นี้ไม่ได้ |
| `GET /api/v1/week7/demo/admin/audit` | `demo_session=week7-test-admin` | `admin-01` / `admin` | `200` | `{"data":{"allowed":true}}` | session id ของคนอื่น, ข้อมูลนอก route นี้ | เป็น `admin` ตรงตามสิทธิ์ของ route |

