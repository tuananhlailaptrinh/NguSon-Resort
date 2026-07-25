# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public_pages.spec.ts >> 🏡 SYS-PUBLIC: Trang Phòng ở (RoomsPage) >> TC-ROOMS-01: Trang /phong-o load thành công
- Location: e2e\public_pages.spec.ts:73:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('header, nav')
Expected: visible
Error: strict mode violation: locator('header, nav') resolved to 2 elements:
    1) <header class="fixed left-0 right-0 z-50 transition-all duration-300 top-0 glass-header shadow-[0_2px_15px_rgba(0,0,0,0.03)] py-3.5">…</header> aka getByRole('banner')
    2) <nav class="hidden xl:flex space-x-6 font-medium text-sm tracking-wide flex-shrink-0">…</nav> aka getByText('Trang chủPhòng nghỉSpa & Wellness Gói trị liệu đặc trưngĐặt lịch Spa & Trị liệu')

Call log:
  - Expect "toBeVisible" with timeout 8000ms
  - waiting for locator('header, nav')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - banner [ref=e4]:
    - generic [ref=e6]:
      - link "Ngũ Sơn Resort & Spa" [ref=e7] [cursor=pointer]:
        - /url: /
        - img [ref=e9]
        - generic [ref=e12]:
          - generic [ref=e13]: Ngũ Sơn
          - generic [ref=e14]: Resort & Spa
      - navigation [ref=e15]:
        - link "Trang chủ" [ref=e16] [cursor=pointer]:
          - /url: /
        - link "Phòng nghỉ" [ref=e17] [cursor=pointer]:
          - /url: /phong-o
        - generic [ref=e19] [cursor=pointer]:
          - text: Spa & Wellness
          - img [ref=e20]
        - generic [ref=e23] [cursor=pointer]:
          - text: Ẩm thực
          - img [ref=e24]
      - generic [ref=e26]:
        - generic [ref=e27]:
          - link "Đăng nhập" [ref=e28] [cursor=pointer]:
            - /url: /dang-nhap
          - generic [ref=e29]: "|"
          - link "Đăng ký" [ref=e30] [cursor=pointer]:
            - /url: /dang-ky
        - button "VI" [ref=e32] [cursor=pointer]:
          - img [ref=e33]
          - generic [ref=e36]: VI
          - img [ref=e37]
        - link "Đặt lịch" [ref=e39] [cursor=pointer]:
          - /url: /dat-lich
  - main [ref=e40]:
    - generic [ref=e41]:
      - generic:
        - generic:
          - generic: 01 // KHÔNG GIAN
        - generic:
          - generic: 02 // HẠNG PHÒNG
        - generic:
          - generic: 03 // BẢNG SO SÁNH
        - generic:
          - generic: 04 // REVIEW
      - generic [ref=e45]:
        - generic [ref=e47]:
          - img [ref=e48]
          - text: Ngũ Sơn Signature Living
        - heading "KHÔNG GIAN NGHỈ DƯỠNG Độc Bản & Trị Liệu" [level=1] [ref=e51]:
          - text: KHÔNG GIAN NGHỈ DƯỠNG
          - text: Độc Bản & Trị Liệu
        - paragraph [ref=e55]: Được kiến tạo từ nguồn cảm hứng sâu sắc với thiên nhiên rừng núi, từng căn Bungalow mộc mạc bên suối hay các Biệt thự đồi trà biệt lập đều mở ra hành trình chữa lành, cân bằng trọn vẹn thân - tâm - trí.
      - generic [ref=e58]:
        - button "Tất cả" [ref=e59] [cursor=pointer]: Tất cả
        - button "Phòng Đôi/Bungalow" [ref=e61] [cursor=pointer]: Phòng Đôi/Bungalow
        - button "Phòng Gia Đình/Villa" [ref=e62] [cursor=pointer]: Phòng Gia Đình/Villa
        - button "Phòng Cộng Đồng/Tập Thể" [ref=e63] [cursor=pointer]: Phòng Cộng Đồng/Tập Thể
      - generic [ref=e66]:
        - generic [ref=e68]:
          - generic: "01"
          - generic [ref=e69]:
            - img "Bungalow Gỗ Hướng Suối" [ref=e70]
            - generic [ref=e71]: Phòng Đôi/Bungalow
            - generic [ref=e72]: Ban công suối
          - generic [ref=e74]:
            - generic [ref=e75]:
              - generic [ref=e76]:
                - img [ref=e77]
                - text: Ngũ Sơn Living Suite
              - heading "Bungalow Gỗ Hướng Suối" [level=2] [ref=e79]
              - paragraph [ref=e80]: Nằm ẩn mình dưới tán cây cổ thụ bên khe suối nhỏ. Thiết kế mở với vách kính lớn đón sương mai, hiên trà bằng tre mộc mạc và bồn tắm gỗ Hinoki thơm ngát ngoài trời.
              - generic [ref=e81]:
                - generic [ref=e82]:
                  - generic [ref=e83]: Không gian
                  - text: 65 m²
                - generic [ref=e84]:
                  - generic [ref=e85]: Sức chứa
                  - text: 2 Người lớn
                - generic [ref=e86]:
                  - generic [ref=e87]: Phương pháp
                  - text: Trị liệu
              - generic [ref=e88]:
                - generic [ref=e89]:
                  - generic [ref=e90]: Tiện ích đi kèm
                  - list [ref=e91]:
                    - listitem [ref=e92]: • Bồn tắm khoáng nóng gỗ Hinoki
                    - listitem [ref=e93]: • Ban công thông xanh viễn cảnh
                    - listitem [ref=e94]: • Hồ khoáng tràn đồi riêng biệt
                - generic [ref=e95]:
                  - generic [ref=e96]: Liệu trình trị liệu
                  - list [ref=e97]:
                    - listitem [ref=e98]: • Lớp Thiền & Yoga tĩnh tâm sáng
                    - listitem [ref=e99]: • Nước kiềm hydro đào thải độc
                    - listitem [ref=e100]: • Trà an thần hữu cơ thảo mộc
            - generic [ref=e101]:
              - generic [ref=e102]:
                - generic [ref=e103]: Báo giá trọn gói
                - generic [ref=e104]: Giá từ 1.800.000 ₫ / đêm
              - link "Yêu cầu báo giá" [ref=e105] [cursor=pointer]:
                - /url: /dat-lich
                - generic [ref=e106]: Yêu cầu báo giá
                - img [ref=e107]
        - generic [ref=e110]:
          - generic: "02"
          - generic [ref=e111]:
            - img "Bungalow Đá Cuội Bên Rừng" [ref=e112]
            - generic [ref=e113]: Phòng Đôi/Bungalow
            - generic [ref=e114]: Mái kính ngắm sao
          - generic [ref=e116]:
            - generic [ref=e117]:
              - generic [ref=e118]:
                - img [ref=e119]
                - text: Ngũ Sơn Living Suite
              - heading "Bungalow Đá Cuội Bên Rừng" [level=2] [ref=e121]
              - paragraph [ref=e122]: Thiết kế vách đá cuội tự nhiên mộc mạc và sang trọng, nép mình bên sườn đồi thông thơ mộng. Sở hữu bồn tắm đá lộ thiên riêng tư và mái kính ngắm sao đêm tuyệt đẹp.
              - generic [ref=e123]:
                - generic [ref=e124]:
                  - generic [ref=e125]: Không gian
                  - text: 75 m²
                - generic [ref=e126]:
                  - generic [ref=e127]: Sức chứa
                  - text: 3 Người lớn
                - generic [ref=e128]:
                  - generic [ref=e129]: Phương pháp
                  - text: Trị liệu
              - generic [ref=e130]:
                - generic [ref=e131]:
                  - generic [ref=e132]: Tiện ích đi kèm
                  - list [ref=e133]:
                    - listitem [ref=e134]: • Bồn tắm khoáng nóng gỗ Hinoki
                    - listitem [ref=e135]: • Ban công thông xanh viễn cảnh
                    - listitem [ref=e136]: • Hồ khoáng tràn đồi riêng biệt
                - generic [ref=e137]:
                  - generic [ref=e138]: Liệu trình trị liệu
                  - list [ref=e139]:
                    - listitem [ref=e140]: • Lớp Thiền & Yoga tĩnh tâm sáng
                    - listitem [ref=e141]: • Nước kiềm hydro đào thải độc
                    - listitem [ref=e142]: • Trà an thần hữu cơ thảo mộc
            - generic [ref=e143]:
              - generic [ref=e144]:
                - generic [ref=e145]: Báo giá trọn gói
                - generic [ref=e146]: Giá từ 1.800.000 ₫ / đêm
              - link "Yêu cầu báo giá" [ref=e147] [cursor=pointer]:
                - /url: /dat-lich
                - generic [ref=e148]: Yêu cầu báo giá
                - img [ref=e149]
        - generic [ref=e152]:
          - generic: "03"
          - generic [ref=e153]:
            - img "Biệt Thự Đồi Trà Thiền Định" [ref=e154]
            - generic [ref=e155]: Phòng Gia Đình/Villa
            - generic [ref=e156]: Bể bơi riêng
          - generic [ref=e158]:
            - generic [ref=e159]:
              - generic [ref=e160]:
                - img [ref=e161]
                - text: Ngũ Sơn Living Suite
              - heading "Biệt Thự Đồi Trà Thiền Định" [level=2] [ref=e163]
              - paragraph [ref=e164]: Tọa lạc trên đỉnh đồi lộng gió với tầm nhìn 360 độ ra thung lũng Ngũ Sơn xanh biếc. Tích hợp phòng tập yoga riêng biệt và hồ bơi khoáng nóng mini tràn viền.
              - generic [ref=e165]:
                - generic [ref=e166]:
                  - generic [ref=e167]: Không gian
                  - text: 120 m²
                - generic [ref=e168]:
                  - generic [ref=e169]: Sức chứa
                  - text: 4 Người lớn
                - generic [ref=e170]:
                  - generic [ref=e171]: Phương pháp
                  - text: Trị liệu
              - generic [ref=e172]:
                - generic [ref=e173]:
                  - generic [ref=e174]: Tiện ích đi kèm
                  - list [ref=e175]:
                    - listitem [ref=e176]: • Bồn tắm khoáng nóng gỗ Hinoki
                    - listitem [ref=e177]: • Ban công thông xanh viễn cảnh
                    - listitem [ref=e178]: • Hồ khoáng tràn đồi riêng biệt
                - generic [ref=e179]:
                  - generic [ref=e180]: Liệu trình trị liệu
                  - list [ref=e181]:
                    - listitem [ref=e182]: • Lớp Thiền & Yoga tĩnh tâm sáng
                    - listitem [ref=e183]: • Nước kiềm hydro đào thải độc
                    - listitem [ref=e184]: • Trà an thần hữu cơ thảo mộc
            - generic [ref=e185]:
              - generic [ref=e186]:
                - generic [ref=e187]: Báo giá trọn gói
                - generic [ref=e188]: Giá từ 3.600.000 ₫ / đêm
              - link "Yêu cầu báo giá" [ref=e189] [cursor=pointer]:
                - /url: /dat-lich
                - generic [ref=e190]: Yêu cầu báo giá
                - img [ref=e191]
        - generic [ref=e194]:
          - generic: "04"
          - generic [ref=e195]:
            - img "Biệt Thự Gia Đình Sen Trắng" [ref=e196]
            - generic [ref=e197]: Phòng Gia Đình/Villa
            - generic [ref=e198]: Sân vườn & Bếp riêng
          - generic [ref=e200]:
            - generic [ref=e201]:
              - generic [ref=e202]:
                - img [ref=e203]
                - text: Ngũ Sơn Living Suite
              - heading "Biệt Thự Gia Đình Sen Trắng" [level=2] [ref=e205]
              - paragraph [ref=e206]: Nằm biệt lập bên đồi thông yên tĩnh với vườn hoa sen bao quanh. Thiết kế 3 phòng ngủ tiện nghi, phòng khách và bếp nấu ăn đầy đủ dụng cụ, mang lại cảm giác ấm cúng như chính ngôi nhà của bạn.
              - generic [ref=e207]:
                - generic [ref=e208]:
                  - generic [ref=e209]: Không gian
                  - text: 180 m²
                - generic [ref=e210]:
                  - generic [ref=e211]: Sức chứa
                  - text: 6 - 8 Người lớn
                - generic [ref=e212]:
                  - generic [ref=e213]: Phương pháp
                  - text: Trị liệu
              - generic [ref=e214]:
                - generic [ref=e215]:
                  - generic [ref=e216]: Tiện ích đi kèm
                  - list [ref=e217]:
                    - listitem [ref=e218]: • Bồn tắm khoáng nóng gỗ Hinoki
                    - listitem [ref=e219]: • Ban công thông xanh viễn cảnh
                    - listitem [ref=e220]: • Hồ khoáng tràn đồi riêng biệt
                - generic [ref=e221]:
                  - generic [ref=e222]: Liệu trình trị liệu
                  - list [ref=e223]:
                    - listitem [ref=e224]: • Lớp Thiền & Yoga tĩnh tâm sáng
                    - listitem [ref=e225]: • Nước kiềm hydro đào thải độc
                    - listitem [ref=e226]: • Trà an thần hữu cơ thảo mộc
            - generic [ref=e227]:
              - generic [ref=e228]:
                - generic [ref=e229]: Báo giá trọn gói
                - generic [ref=e230]: Giá từ 3.600.000 ₫ / đêm
              - link "Yêu cầu báo giá" [ref=e231] [cursor=pointer]:
                - /url: /dat-lich
                - generic [ref=e232]: Yêu cầu báo giá
                - img [ref=e233]
        - generic [ref=e236]:
          - generic: "05"
          - generic [ref=e237]:
            - img "Nhà Sàn Cộng Đồng Đông Sơn" [ref=e238]
            - generic [ref=e239]: Phòng Cộng Đồng/Tập Thể
            - generic [ref=e240]: Phù hợp Teambuilding
          - generic [ref=e242]:
            - generic [ref=e243]:
              - generic [ref=e244]:
                - img [ref=e245]
                - text: Ngũ Sơn Living Suite
              - heading "Nhà Sàn Cộng Đồng Đông Sơn" [level=2] [ref=e247]
              - paragraph [ref=e248]: Công trình kiến trúc nhà sàn gỗ truyền thống quy mô lớn, thiết kế mở đón gió mát núi rừng. Trang bị đệm nằm futon organic cao cấp, không gian sinh hoạt chung rộng rãi phù hợp cho các hoạt động bonding, làm việc nhóm hoặc lửa trại ngoài trời của các công ty.
              - generic [ref=e249]:
                - generic [ref=e250]:
                  - generic [ref=e251]: Không gian
                  - text: 250 m²
                - generic [ref=e252]:
                  - generic [ref=e253]: Sức chứa
                  - text: 15 - 25 Khách
                - generic [ref=e254]:
                  - generic [ref=e255]: Phương pháp
                  - text: Trị liệu
              - generic [ref=e256]:
                - generic [ref=e257]:
                  - generic [ref=e258]: Tiện ích đi kèm
                  - list [ref=e259]:
                    - listitem [ref=e260]: • Bồn tắm khoáng nóng gỗ Hinoki
                    - listitem [ref=e261]: • Ban công thông xanh viễn cảnh
                    - listitem [ref=e262]: • Hồ khoáng tràn đồi riêng biệt
                - generic [ref=e263]:
                  - generic [ref=e264]: Liệu trình trị liệu
                  - list [ref=e265]:
                    - listitem [ref=e266]: • Lớp Thiền & Yoga tĩnh tâm sáng
                    - listitem [ref=e267]: • Nước kiềm hydro đào thải độc
                    - listitem [ref=e268]: • Trà an thần hữu cơ thảo mộc
            - generic [ref=e269]:
              - generic [ref=e270]:
                - generic [ref=e271]: Báo giá trọn gói
                - generic [ref=e272]: Giá từ 9.000.000 ₫ / đêm
              - link "Yêu cầu báo giá" [ref=e273] [cursor=pointer]:
                - /url: /dat-lich
                - generic [ref=e274]: Yêu cầu báo giá
                - img [ref=e275]
        - generic [ref=e278]:
          - generic: "06"
          - generic [ref=e279]:
            - img "Nhà Chung 50 Thung Lũng Xanh" [ref=e280]
            - generic [ref=e281]: Phòng Cộng Đồng/Tập Thể
            - generic [ref=e282]: Hồ bơi tràn đồi & Vườn riêng
          - generic [ref=e284]:
            - generic [ref=e285]:
              - generic [ref=e286]:
                - img [ref=e287]
                - text: Ngũ Sơn Living Suite
              - heading "Nhà Chung 50 Thung Lũng Xanh" [level=2] [ref=e289]
              - paragraph [ref=e290]: Tọa lạc giữa thung lũng xanh mướt, bao bọc bởi đồi thông và suối ngàn. Thiết kế sang trọng pha trộn gỗ mộc, sở hữu khuôn viên vườn và hồ bơi tràn đồi riêng biệt. Không gian lý tưởng cho các buổi khóa tu trị liệu, hội ngộ gia đình quy mô lớn hoặc sự kiện teambuilding đặc biệt.
              - generic [ref=e291]:
                - generic [ref=e292]:
                  - generic [ref=e293]: Không gian
                  - text: 450 m²
                - generic [ref=e294]:
                  - generic [ref=e295]: Sức chứa
                  - text: 30 - 50 Khách
                - generic [ref=e296]:
                  - generic [ref=e297]: Phương pháp
                  - text: Trị liệu
              - generic [ref=e298]:
                - generic [ref=e299]:
                  - generic [ref=e300]: Tiện ích đi kèm
                  - list [ref=e301]:
                    - listitem [ref=e302]: • Bồn tắm khoáng nóng gỗ Hinoki
                    - listitem [ref=e303]: • Ban công thông xanh viễn cảnh
                    - listitem [ref=e304]: • Hồ khoáng tràn đồi riêng biệt
                - generic [ref=e305]:
                  - generic [ref=e306]: Liệu trình trị liệu
                  - list [ref=e307]:
                    - listitem [ref=e308]: • Lớp Thiền & Yoga tĩnh tâm sáng
                    - listitem [ref=e309]: • Nước kiềm hydro đào thải độc
                    - listitem [ref=e310]: • Trà an thần hữu cơ thảo mộc
            - generic [ref=e311]:
              - generic [ref=e312]:
                - generic [ref=e313]: Báo giá trọn gói
                - generic [ref=e314]: Giá từ 9.000.000 ₫ / đêm
              - link "Yêu cầu báo giá" [ref=e315] [cursor=pointer]:
                - /url: /dat-lich
                - generic [ref=e316]: Yêu cầu báo giá
                - img [ref=e317]
      - generic [ref=e320]:
        - generic [ref=e322]:
          - generic [ref=e323]: So Sánh Đặc Quyền
          - heading "Lựa Chọn Không Gian Phù Hợp" [level=2] [ref=e324]
        - table [ref=e328]:
          - rowgroup [ref=e329]:
            - row "Hạng phòng / Villa Diện tích Sức chứa tối đa Bồn tắm / Trị liệu Hồ bơi riêng Đặc trưng tầm nhìn" [ref=e330]:
              - columnheader "Hạng phòng / Villa" [ref=e331]
              - columnheader "Diện tích" [ref=e332]
              - columnheader "Sức chứa tối đa" [ref=e333]
              - columnheader "Bồn tắm / Trị liệu" [ref=e334]
              - columnheader "Hồ bơi riêng" [ref=e335]
              - columnheader "Đặc trưng tầm nhìn" [ref=e336]
          - rowgroup [ref=e337]:
            - row "Bungalow Hướng Suối / Rừng 65 - 75 m² 2 Người lớn Bồn gỗ Hinoki lộ thiên ngoài trời Không có (Hồ bơi tràn chung) Khe suối tự nhiên hoặc sườn rừng thông" [ref=e338]:
              - cell "Bungalow Hướng Suối / Rừng" [ref=e339]
              - cell "65 - 75 m²" [ref=e340]
              - cell "2 Người lớn" [ref=e341]
              - cell "Bồn gỗ Hinoki lộ thiên ngoài trời" [ref=e342]
              - cell "Không có (Hồ bơi tràn chung)" [ref=e343]
              - cell "Khe suối tự nhiên hoặc sườn rừng thông" [ref=e344]
            - row "Biệt Thự Đồi Trà / Sen Trắng 120 - 180 m² 4 - 8 Người lớn Hồ khoáng nóng mini & Yoga deck riêng Có (Hồ bơi khoáng tràn viền riêng) Tầm nhìn 360 độ đỉnh đồi trà hoặc hồ sen" [ref=e345]:
              - cell "Biệt Thự Đồi Trà / Sen Trắng" [ref=e346]
              - cell "120 - 180 m²" [ref=e347]
              - cell "4 - 8 Người lớn" [ref=e348]
              - cell "Hồ khoáng nóng mini & Yoga deck riêng" [ref=e349]
              - cell "Có (Hồ bơi khoáng tràn viền riêng)" [ref=e350]
              - cell "Tầm nhìn 360 độ đỉnh đồi trà hoặc hồ sen" [ref=e351]
            - row "Nhà Sàn / Biệt Thự Tập Thể 110 - 320 m² 8 - 30 Người lớn Khu thiền chung & bồn khoáng lớn Tùy hạng biệt thự view hồ Rừng thông bạt ngàn hoặc mặt hồ yên ả" [ref=e352]:
              - cell "Nhà Sàn / Biệt Thự Tập Thể" [ref=e353]
              - cell "110 - 320 m²" [ref=e354]
              - cell "8 - 30 Người lớn" [ref=e355]
              - cell "Khu thiền chung & bồn khoáng lớn" [ref=e356]
              - cell "Tùy hạng biệt thự view hồ" [ref=e357]
              - cell "Rừng thông bạt ngàn hoặc mặt hồ yên ả" [ref=e358]
      - generic [ref=e360]:
        - generic [ref=e362]:
          - generic [ref=e363]: Trải Nghiệm Thực Tế
          - heading "Chia Sẻ Từ Khách Lưu Trú" [level=2] [ref=e364]
        - generic [ref=e366]:
          - generic [ref=e368]:
            - generic [ref=e369]: “
            - generic [ref=e370]:
              - paragraph [ref=e371]: "\"Mọi chi tiết trong Bungalow gỗ hướng suối đều toát lên vẻ tinh tế, mộc mạc và sang trọng. Nằm ngâm mình trong bồn Hinoki thơm lừng ngoài trời nghe tiếng suối róc rách, sương mai lùa qua ô cửa kính mang lại cảm giác bình yên đến lạ kỳ mà không resort nào có được.\""
              - generic [ref=e372]:
                - generic [ref=e373]: Chị Khánh Chi
                - generic [ref=e374]: Bungalow 101 • 05/2026
          - generic [ref=e376]:
            - generic [ref=e377]: “
            - generic [ref=e378]:
              - paragraph [ref=e379]: "\"Chúng tôi tổ chức kỳ nghỉ teambuilding cho công ty tại khu Nhà sàn Đông Sơn. Kiến trúc trần tre gỗ cao rộng mát mẻ, đệm nằm êm ái organic sạch sẽ. Buổi tối đốt lửa trại giữa ngút ngàn thông reo là kỉ niệm vô cùng tuyệt vời cho toàn phòng ban.\""
              - generic [ref=e380]:
                - generic [ref=e381]: Anh Hoàng Minh
                - generic [ref=e382]: Nhà sàn 501 • 06/2026
      - generic [ref=e384]:
        - generic [ref=e386]:
          - generic [ref=e387]: Đặt Phòng Đơn Giản
          - heading "Quy Trình Liên Hệ Trực Quan" [level=2] [ref=e388]
        - generic [ref=e390]:
          - generic [ref=e392]:
            - generic [ref=e393]: "01"
            - heading "Chọn Hạng Phòng" [level=5] [ref=e394]
            - paragraph [ref=e395]: Tham khảo danh sách phòng đôi, biệt thự đồi trà hoặc khu nhà sàn lớn phù hợp với nhu cầu.
          - generic [ref=e397]:
            - generic [ref=e398]: "02"
            - heading "Gửi Thông Tin Yêu Cầu" [level=5] [ref=e399]
            - paragraph [ref=e400]: Click nút 'Nhận tư vấn báo giá' để gửi thông tin về đoàn khách và thời gian mong muốn nghỉ dưỡng.
          - generic [ref=e402]:
            - generic [ref=e403]: "03"
            - heading "Nhận Tư Vấn Chi Tiết" [level=5] [ref=e404]
            - paragraph [ref=e405]: CSKH sẽ liên lạc lại trong vòng 2 giờ để gửi chiết khấu đặc biệt kèm theo thực đơn trị liệu đi kèm.
          - generic [ref=e407]:
            - generic [ref=e408]: "04"
            - heading "Tận Hưởng Kỳ Nghỉ" [level=5] [ref=e409]
            - paragraph [ref=e410]: Hoàn tất đặt lịch cọc và chuẩn bị sẵn sàng cho hành trình cân bằng năng lượng tuyệt diệu tại Ngũ Sơn.
  - contentinfo [ref=e411]:
    - generic [ref=e414]:
      - generic [ref=e415]:
        - generic [ref=e416]:
          - generic [ref=e417]:
            - img [ref=e419]
            - generic [ref=e422]: Ngũ Sơn Resort
          - paragraph [ref=e423]: Nơi kết hợp tinh hoa của thiên nhiên núi rừng và các liệu pháp trị liệu cổ truyền, giúp khơi nguồn sức sống mới và nuôi dưỡng tâm hồn bạn.
          - generic [ref=e424]:
            - link "Facebook" [ref=e425] [cursor=pointer]:
              - /url: "#"
              - img [ref=e426]
            - link "Instagram" [ref=e428] [cursor=pointer]:
              - /url: "#"
              - img [ref=e429]
            - link "Youtube" [ref=e432] [cursor=pointer]:
              - /url: "#"
              - img [ref=e433]
        - generic [ref=e436]:
          - heading "Khám Phá" [level=4] [ref=e437]
          - list [ref=e438]:
            - listitem [ref=e439]:
              - link "Trang chủ" [ref=e440] [cursor=pointer]:
                - /url: /
            - listitem [ref=e441]:
              - link "Liệu Trình Chữa Lành" [ref=e442] [cursor=pointer]:
                - /url: /#services
            - listitem [ref=e443]:
              - link "Phòng nghỉ" [ref=e444] [cursor=pointer]:
                - /url: /phong-o
            - listitem [ref=e445]:
              - link "Đặt lịch" [ref=e446] [cursor=pointer]:
                - /url: /dat-lich
        - generic [ref=e447]:
          - heading "Liệu Trình Chữa Lành" [level=4] [ref=e448]
          - list [ref=e449]:
            - listitem [ref=e450]: Ẩm thực thực dưỡng organic
            - listitem [ref=e451]: Massage & Spa thảo dược
            - listitem [ref=e452]: Yoga thở & Thiền định phục hồi
            - listitem [ref=e453]: Vật lý trị liệu cột sống
        - generic [ref=e454]:
          - heading "Liên Hệ" [level=4] [ref=e455]
          - list [ref=e456]:
            - listitem [ref=e457]:
              - img [ref=e458]
              - generic [ref=e461]: Thung Lũng Ngũ Sơn, Xã Hòa Ninh, Huyện Hòa Vang, Đà Nẵng
            - listitem [ref=e462]:
              - img [ref=e463]
              - generic [ref=e465]: 1900 8888 (Hotline 24/7)
            - listitem [ref=e466]:
              - img [ref=e467]
              - generic [ref=e470]: info@ngusonresort.com.vn
      - generic [ref=e471]:
        - paragraph [ref=e472]: © 2026 Ngũ Sơn Resort. Tất cả các quyền được bảo lưu.
        - generic [ref=e473]:
          - link "Chính sách bảo mật" [ref=e474] [cursor=pointer]:
            - /url: "#"
          - link "Điều khoản dịch vụ" [ref=e475] [cursor=pointer]:
            - /url: "#"
```

# Test source

```ts
  1   | /**
  2   |  * SYS-PUBLIC: Public Pages Navigation & Content Tests
  3   |  * Tests: Trang chủ, Phòng ở, Spa, Nhà hàng, Yoga, Trị liệu, Khuyến mãi
  4   |  * App routes: / | /phong-o | /spa | /nha-hang | /yoga | /vat-ly-tri-lieu | /khuyen-mai
  5   |  */
  6   | import { test, expect } from '@playwright/test';
  7   | 
  8   | test.describe('🏠 SYS-PUBLIC: Trang chủ (Home Page)', () => {
  9   | 
  10  |   test('TC-HOME-01: Trang chủ load thành công, title đúng', async ({ page }) => {
  11  |     await page.goto('/');
  12  |     await page.waitForLoadState('networkidle');
  13  | 
  14  |     // Kiểm tra page có nội dung (không blank)
  15  |     await expect(page.locator('body')).not.toBeEmpty();
  16  | 
  17  |     // Phải có header navigation
  18  |     await expect(page.locator('header, nav')).toBeVisible();
  19  |   });
  20  | 
  21  |   test('TC-HOME-02: Header navigation chứa các link chính', async ({ page }) => {
  22  |     await page.goto('/');
  23  |     await page.waitForLoadState('networkidle');
  24  | 
  25  |     // Kiểm tra có ít nhất 3 navigation links
  26  |     const navLinks = page.locator('header a, nav a');
  27  |     const count = await navLinks.count();
  28  |     expect(count).toBeGreaterThanOrEqual(3);
  29  |   });
  30  | 
  31  |   test('TC-HOME-03: Link đến trang đăng nhập tồn tại', async ({ page }) => {
  32  |     await page.goto('/');
  33  |     await page.waitForLoadState('networkidle');
  34  | 
  35  |     // Tìm link đến /dang-nhap
  36  |     const loginLink = page.locator('a[href="/dang-nhap"]').first();
  37  |     await expect(loginLink).toBeVisible();
  38  |   });
  39  | 
  40  |   test('TC-HOME-04: Footer tồn tại và có nội dung', async ({ page }) => {
  41  |     await page.goto('/');
  42  |     await page.waitForLoadState('networkidle');
  43  | 
  44  |     await expect(page.locator('footer')).toBeVisible();
  45  |   });
  46  | 
  47  |   test('TC-HOME-05: Trang có hero section / banner chính', async ({ page }) => {
  48  |     await page.goto('/');
  49  |     await page.waitForLoadState('networkidle');
  50  | 
  51  |     // Ít nhất 1 heading h1 hoặc h2
  52  |     const headings = page.locator('h1, h2');
  53  |     const count = await headings.count();
  54  |     expect(count).toBeGreaterThanOrEqual(1);
  55  |   });
  56  | 
  57  |   test('TC-HOME-06: Điều hướng sang trang Phòng ở', async ({ page }) => {
  58  |     await page.goto('/');
  59  |     await page.waitForLoadState('networkidle');
  60  | 
  61  |     const roomLink = page.locator('a[href="/phong-o"]').first();
  62  |     await roomLink.click();
  63  | 
  64  |     await expect(page).toHaveURL(/phong-o/);
  65  |   });
  66  | 
  67  | });
  68  | 
  69  | // ─── Rooms Page ──────────────────────────────────────────────────────────────
  70  | 
  71  | test.describe('🏡 SYS-PUBLIC: Trang Phòng ở (RoomsPage)', () => {
  72  | 
  73  |   test('TC-ROOMS-01: Trang /phong-o load thành công', async ({ page }) => {
  74  |     await page.goto('/phong-o');
  75  |     await page.waitForLoadState('networkidle');
  76  | 
  77  |     await expect(page.locator('body')).not.toBeEmpty();
> 78  |     await expect(page.locator('header, nav')).toBeVisible();
      |                                               ^ Error: expect(locator).toBeVisible() failed
  79  |   });
  80  | 
  81  |   test('TC-ROOMS-02: Danh sách phòng hiển thị (ít nhất 1 phòng)', async ({ page }) => {
  82  |     await page.goto('/phong-o');
  83  |     await page.waitForLoadState('networkidle');
  84  | 
  85  |     // Tìm các card phòng (div có chứa thông tin phòng)
  86  |     const roomCards = page.locator('[class*="card"], [class*="room"], article, section > div > div');
  87  |     const count = await roomCards.count();
  88  |     expect(count).toBeGreaterThanOrEqual(1);
  89  |   });
  90  | 
  91  |   test('TC-ROOMS-03: Filter category buttons tồn tại', async ({ page }) => {
  92  |     await page.goto('/phong-o');
  93  |     await page.waitForLoadState('networkidle');
  94  | 
  95  |     // Có ít nhất 2 filter buttons (Tất cả, Bungalow, Villa,...)
  96  |     const buttons = page.locator('button');
  97  |     const count = await buttons.count();
  98  |     expect(count).toBeGreaterThanOrEqual(2);
  99  |   });
  100 | 
  101 |   test('TC-ROOMS-04: Nội dung trang chứa từ khóa phòng nghỉ', async ({ page }) => {
  102 |     await page.goto('/phong-o');
  103 |     await page.waitForLoadState('networkidle');
  104 | 
  105 |     // Phải có nội dung tiếng Việt về phòng nghỉ
  106 |     await expect(page.locator('body')).toContainText(/phòng|bungalow|villa|nghỉ|giá/i);
  107 |   });
  108 | 
  109 |   test('TC-ROOMS-05: Bộ lọc "Tất cả" hoạt động', async ({ page }) => {
  110 |     await page.goto('/phong-o');
  111 |     await page.waitForLoadState('networkidle');
  112 | 
  113 |     // Tìm button "Tất cả" hoặc "All"
  114 |     const allBtn = page.locator('button').filter({ hasText: /tất cả|all/i }).first();
  115 |     if (await allBtn.count() > 0) {
  116 |       await allBtn.click();
  117 |       await page.waitForTimeout(500);
  118 |       // Sau click vẫn có nội dung
  119 |       await expect(page.locator('body')).toContainText(/phòng|bungalow|villa/i);
  120 |     } else {
  121 |       // Nếu không tìm thấy button, test vẫn pass (optional test)
  122 |       test.skip();
  123 |     }
  124 |   });
  125 | 
  126 | });
  127 | 
  128 | // ─── Spa Page ────────────────────────────────────────────────────────────────
  129 | 
  130 | test.describe('💆 SYS-PUBLIC: Trang Spa', () => {
  131 | 
  132 |   test('TC-SPA-01: Trang /spa load thành công', async ({ page }) => {
  133 |     await page.goto('/spa');
  134 |     await page.waitForLoadState('networkidle');
  135 | 
  136 |     await expect(page.locator('body')).not.toBeEmpty();
  137 |     await expect(page.locator('body')).toContainText(/spa|trị liệu|massage|dịch vụ/i);
  138 |   });
  139 | 
  140 |   test('TC-SPA-02: Header và footer tồn tại trên trang Spa', async ({ page }) => {
  141 |     await page.goto('/spa');
  142 |     await page.waitForLoadState('networkidle');
  143 | 
  144 |     await expect(page.locator('header, nav')).toBeVisible();
  145 |     await expect(page.locator('footer')).toBeVisible();
  146 |   });
  147 | 
  148 |   test('TC-SPA-03: Có heading mô tả dịch vụ spa', async ({ page }) => {
  149 |     await page.goto('/spa');
  150 |     await page.waitForLoadState('networkidle');
  151 | 
  152 |     const headings = page.locator('h1, h2, h3');
  153 |     const count = await headings.count();
  154 |     expect(count).toBeGreaterThanOrEqual(1);
  155 |   });
  156 | 
  157 | });
  158 | 
  159 | // ─── Restaurant Page ─────────────────────────────────────────────────────────
  160 | 
  161 | test.describe('🍽️ SYS-PUBLIC: Trang Nhà hàng', () => {
  162 | 
  163 |   test('TC-REST-01: Trang /nha-hang load thành công', async ({ page }) => {
  164 |     await page.goto('/nha-hang');
  165 |     await page.waitForLoadState('networkidle');
  166 | 
  167 |     await expect(page.locator('body')).not.toBeEmpty();
  168 |     await expect(page.locator('body')).toContainText(/nhà hàng|restaurant|thực đơn|món|ăn/i);
  169 |   });
  170 | 
  171 |   test('TC-REST-02: Header và footer tồn tại', async ({ page }) => {
  172 |     await page.goto('/nha-hang');
  173 |     await page.waitForLoadState('networkidle');
  174 | 
  175 |     await expect(page.locator('header, nav')).toBeVisible();
  176 |     await expect(page.locator('footer')).toBeVisible();
  177 |   });
  178 | 
```