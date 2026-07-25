# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public_pages.spec.ts >> 🏠 SYS-PUBLIC: Trang chủ (Home Page) >> TC-HOME-01: Trang chủ load thành công, title đúng
- Location: e2e\public_pages.spec.ts:10:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: locator('header, nav')
Expected: visible
Error: strict mode violation: locator('header, nav') resolved to 2 elements:
    1) <header class="fixed left-0 right-0 z-50 transition-all duration-300 top-0 bg-gradient-to-b from-black/60 to-transparent py-6">…</header> aka getByRole('banner')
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
      - generic [ref=e45]:
        - generic [ref=e47]:
          - img [ref=e48]
          - text: Ngũ Sơn Signature Living
        - heading "NƠI TRẢI NGHIỆM Trị Liệu Tự Nhiên" [level=1] [ref=e51]:
          - text: NƠI TRẢI NGHIỆM
          - text: Trị Liệu Tự Nhiên
        - paragraph [ref=e55]: Hãy đặt chân vào vùng đất của tĩnh lặng và phục hồi. Nơi mỗi vị khách đều được đón tiếp như những vị hoàng đế, trải nghiệm các liệu trình y học cổ truyền và tận hưởng đặc quyền sống chánh niệm trọn vẹn.
        - generic [ref=e57]:
          - link "Đặt lịch trải nghiệm" [ref=e58] [cursor=pointer]:
            - /url: /dat-lich
          - button "Nhận tư vấn Trị Liệu" [ref=e59] [cursor=pointer]
      - generic [ref=e61]:
        - generic [ref=e63]:
          - generic [ref=e64]: NỀN TẢNG CHỮA LÀNH
          - heading "Triết Lý Sống Chậm Thân - Tâm - Trí" [level=2] [ref=e65]
          - img [ref=e68]
          - paragraph [ref=e72]: Tại Ngũ Sơn, sự thư thái và tái sinh đích thực đạt được khi ba yếu tố cốt lõi của sinh mệnh được kết nối đồng điệu với nhịp đập tự nhiên.
        - generic [ref=e73]:
          - generic [ref=e75]:
            - generic [ref=e76]: I
            - generic [ref=e77]:
              - generic [ref=e78]: Thân
              - heading "Nuôi Dưỡng Bản Thể" [level=3] [ref=e79]
              - paragraph [ref=e80]: Giải phóng mọi tắc nghẽn thể chất bằng liệu pháp tắm lá thuốc Dao Đỏ, ngâm mình trong dòng khoáng nóng gỗ Tuyết Tùng và các chế độ dinh dưỡng trị liệu thực dưỡng.
            - list [ref=e81]:
              - listitem [ref=e82]: • Ẩm thực hữu cơ 100% tự nhiên
              - listitem [ref=e83]: • Ngâm lá thuốc Dao Đỏ lộ thiên
              - listitem [ref=e84]: • Phục hồi cơ khớp cột sống
          - generic [ref=e86]:
            - generic [ref=e87]: II
            - generic [ref=e88]:
              - generic [ref=e89]: Tâm
              - heading "Tìm Về Tĩnh Lặng" [level=3] [ref=e90]
              - paragraph [ref=e91]: Lắng nghe hơi thở giữa sương mai đồi thông. Xoa dịu tâm trí thông qua những buổi Hatha Yoga phục hồi sức sống và âm thanh trầm bổng từ chuông xoay Tây Tạng.
            - list [ref=e92]:
              - listitem [ref=e93]: • Thiền định Forest Bathing sớm mai
              - listitem [ref=e94]: • Yoga dòng chảy năng lượng phục hồi
              - listitem [ref=e95]: • Liệu pháp chuông xoay Tây Tạng
          - generic [ref=e97]:
            - generic [ref=e98]: III
            - generic [ref=e99]:
              - generic [ref=e100]: Trí
              - heading "Khai Mở Tuệ Giác" [level=3] [ref=e101]
              - paragraph [ref=e102]: Khám phá sự uyên bác từ y học cổ truyền. Khởi động chương trình Digital Detox để ngắt kết nối với thế giới công nghệ ồn ào và quay về đối thoại nội tâm.
            - list [ref=e103]:
              - listitem [ref=e104]: • Không gian Digital Detox ngắt kết nối
              - listitem [ref=e105]: • Thư viện sách sức khỏe & triết học
              - listitem [ref=e106]: • Trà đạo đàm đạo y học tự nhiên
      - generic [ref=e108]:
        - generic [ref=e110]:
          - generic [ref=e111]: LỘ TRÌNH ĐỘC BẢN
          - heading "Liệu Pháp Chữa Lành Trị Liệu Cao Cấp" [level=2] [ref=e112]
          - paragraph [ref=e114]: Các phương pháp chăm sóc sức khỏe chủ động được nghiên cứu và thiết kế chuyên biệt bởi các bác sĩ đầu ngành y học tự nhiên.
        - generic [ref=e115]:
          - generic [ref=e117]:
            - generic: "01"
            - generic [ref=e118]:
              - img "Spa & Trị Liệu Thảo Dược Cổ Truyền" [ref=e119]
              - generic [ref=e120]: Ngũ Sơn Retreat
            - generic [ref=e121]:
              - generic [ref=e122]:
                - generic [ref=e123]:
                  - img [ref=e124]
                  - text: Phục Hồi Thể Chất
                - heading "Spa & Trị Liệu Thảo Dược Cổ Truyền" [level=3] [ref=e126]
                - paragraph [ref=e127]: Lấy cảm hứng từ y học dân gian Việt Nam và các phương pháp thư giãn châu Á, liệu trình tắm lá Dao Đỏ, mát-xa đá bazan và tinh dầu hữu cơ giúp đả thông kinh mạch, lưu thông khí huyết hiệu quả.
              - generic [ref=e128]:
                - generic [ref=e129]: Liệu trình chi tiết bao gồm
                - list [ref=e130]:
                  - listitem [ref=e131]:
                    - generic [ref=e133]: Ngâm tắm lá thuốc Dao Đỏ
                  - listitem [ref=e134]:
                    - generic [ref=e136]: Massage đá nóng núi lửa
                  - listitem [ref=e137]:
                    - generic [ref=e139]: Xông hơi thảo mộc Hoàng Thổ
              - button "Liên hệ đặt lịch" [ref=e141] [cursor=pointer]:
                - generic [ref=e142]: Liên hệ đặt lịch
                - img [ref=e143]
          - generic [ref=e146]:
            - generic: "02"
            - generic [ref=e147]:
              - img "Yoga & Thiền Định Giữa Rừng Thông" [ref=e148]
              - generic [ref=e149]: Ngũ Sơn Retreat
            - generic [ref=e150]:
              - generic [ref=e151]:
                - generic [ref=e152]:
                  - img [ref=e153]
                  - text: Tĩnh Tâm Trị Liệu
                - heading "Yoga & Thiền Định Giữa Rừng Thông" [level=3] [ref=e155]
                - paragraph [ref=e156]: Được hướng dẫn bởi các huấn luyện viên chuyên nghiệp quốc tế, lớp học Hatha Yoga phục hồi và thiền chuông xoay Tây Tạng giúp xoa dịu những lo âu, mở ra chiều sâu tĩnh lặng trong tâm thức của bạn.
              - generic [ref=e157]:
                - generic [ref=e158]: Liệu trình chi tiết bao gồm
                - list [ref=e159]:
                  - listitem [ref=e160]:
                    - generic [ref=e162]: Thiền định forest-bathing
                  - listitem [ref=e163]:
                    - generic [ref=e165]: Yoga trị liệu đau mỏi cổ vai gáy
                  - listitem [ref=e166]:
                    - generic [ref=e168]: Liệu pháp âm thanh Chuông Xoay
              - button "Liên hệ đặt lịch" [ref=e170] [cursor=pointer]:
                - generic [ref=e171]: Liên hệ đặt lịch
                - img [ref=e172]
          - generic [ref=e175]:
            - generic: "03"
            - generic [ref=e176]:
              - img "Vật Lý Trị Liệu Chuyên Sâu Cột Sống" [ref=e177]
              - generic [ref=e178]: Ngũ Sơn Retreat
            - generic [ref=e179]:
              - generic [ref=e180]:
                - generic [ref=e181]:
                  - img [ref=e182]
                  - text: Chăm Sóc Y Khoa
                - heading "Vật Lý Trị Liệu Chuyên Sâu Cột Sống" [level=3] [ref=e184]
                - paragraph [ref=e185]: Chương trình phục hồi chức năng xương khớp, thoát vị đĩa đệm sử dụng các máy xung điện, kéo giãn cột sống hiện đại kết hợp các bài tập nắn chỉnh cơ liên kết chuyên khoa bởi đội ngũ y bác sĩ đầu ngành.
              - generic [ref=e186]:
                - generic [ref=e187]: Liệu trình chi tiết bao gồm
                - list [ref=e188]:
                  - listitem [ref=e189]:
                    - generic [ref=e191]: Kéo giãn cột sống công nghệ cao
                  - listitem [ref=e192]:
                    - generic [ref=e194]: Trị liệu laser mềm chống viêm
                  - listitem [ref=e195]:
                    - generic [ref=e197]: Bài tập nắn chỉnh khớp cột sống
              - button "Liên hệ đặt lịch" [ref=e199] [cursor=pointer]:
                - generic [ref=e200]: Liên hệ đặt lịch
                - img [ref=e201]
      - generic [ref=e204]:
        - generic [ref=e206]:
          - generic [ref=e207]:
            - generic [ref=e208]: BIỆT THỰ NGHỈ DƯỠNG
            - heading "Không Gian Lưu Trú Độc Bản Gần Gũi Thiên Nhiên" [level=2] [ref=e209]
          - paragraph [ref=e211]: Tọa lạc riêng tư bên bờ suối róc rách hay ẩn mình giữa vạt thông xanh. Từng căn Bungalow, Villa được xây dựng hoàn toàn từ gỗ tuyết tùng, đá cuội và lá tranh organic mang lại năng lượng phong thủy vượng khí.
        - generic [ref=e212]:
          - generic [ref=e214]:
            - generic: "01"
            - img "Bungalow Gỗ Hướng Suối" [ref=e216]
            - generic [ref=e218]:
              - generic [ref=e219]:
                - generic [ref=e220]: Ban công suối
                - heading "Bungalow Gỗ Hướng Suối" [level=3] [ref=e221]
                - paragraph [ref=e222]: Nằm ẩn mình dưới tán cây cổ thụ bên khe suối nhỏ. Thiết kế mở với vách kính lớn đón sương mai, hiên trà bằng tre mộc mạc và bồn tắm gỗ Hinoki thơm ngát ngoài trời.
              - generic [ref=e223]:
                - generic [ref=e224]:
                  - generic [ref=e225]: Diện tích
                  - text: 65 m²
                - generic [ref=e226]:
                  - generic [ref=e227]: Sức chứa
                  - text: 2 Người
                - generic [ref=e228]:
                  - generic [ref=e229]: Dịch vụ
                  - text: Thực dưỡng
              - generic [ref=e230]:
                - generic [ref=e231]:
                  - generic [ref=e232]: Giá tham khảo
                  - generic [ref=e233]: 3.200.000 ₫ / đêm
                - link "Xem chi tiết" [ref=e234] [cursor=pointer]:
                  - /url: /phong-o
          - generic [ref=e236]:
            - generic: "02"
            - img "Biệt Thự Đồi Trà Thiền Định" [ref=e238]
            - generic [ref=e240]:
              - generic [ref=e241]:
                - generic [ref=e242]: Bể bơi riêng
                - heading "Biệt Thự Đồi Trà Thiền Định" [level=3] [ref=e243]
                - paragraph [ref=e244]: Tọa lạc trên đỉnh đồi lộng gió với tầm nhìn 360 độ ra thung lũng Ngũ Sơn xanh biếc. Tích hợp phòng tập yoga riêng biệt và hồ bơi khoáng nóng mini tràn viền.
              - generic [ref=e245]:
                - generic [ref=e246]:
                  - generic [ref=e247]: Diện tích
                  - text: 120 m²
                - generic [ref=e248]:
                  - generic [ref=e249]: Sức chứa
                  - text: 4 Người lớn
                - generic [ref=e250]:
                  - generic [ref=e251]: Dịch vụ
                  - text: Thực dưỡng
              - generic [ref=e252]:
                - generic [ref=e253]:
                  - generic [ref=e254]: Giá tham khảo
                  - generic [ref=e255]: 5.800.000 ₫ / đêm
                - link "Xem chi tiết" [ref=e256] [cursor=pointer]:
                  - /url: /phong-o
        - link "Khám Phá Tất Cả Hạng Phòng" [ref=e259] [cursor=pointer]:
          - /url: /phong-o
          - generic [ref=e260]: Khám Phá Tất Cả Hạng Phòng
          - img [ref=e261]
      - generic [ref=e264]:
        - generic [ref=e266]:
          - generic [ref=e267]: NHỊP ĐIỆU HOÀNG GIA
          - heading "Một Ngày Trải Nghiệm Chánh Niệm" [level=2] [ref=e268]
          - img [ref=e271]
          - paragraph [ref=e275]: Hành trình nghỉ dưỡng được thiết kế khoa học dựa theo nhịp sinh học tự nhiên của cơ thể để tối ưu khả năng tự chữa lành của tế bào.
        - generic [ref=e276]:
          - generic [ref=e278]:
            - generic [ref=e279]: "01"
            - generic [ref=e280]:
              - generic [ref=e281]:
                - generic [ref=e282]: ⏱ 06:30
                - generic [ref=e283]: Thiền Định & Prana Breathing
              - heading "Bình Minh Thiền Định Rừng Thông" [level=3] [ref=e284]
              - paragraph [ref=e285]: Đón nhận tia nắng đầu tiên xuyên qua kẽ lá, hít thở bầu không khí tinh khiết và bắt đầu ngày mới bằng bài thiền hành giải phóng căng thẳng.
          - generic [ref=e287]:
            - generic [ref=e288]: "02"
            - generic [ref=e289]:
              - generic [ref=e290]:
                - generic [ref=e291]: ⏱ 08:00
                - generic [ref=e292]: Trị Liệu Dinh Dưỡng Sạch
              - heading "Bữa Sáng Thực Dưỡng Hữu Cơ" [level=3] [ref=e293]
              - paragraph [ref=e294]: Thực đơn chế biến từ rau xanh, nấm thảo dược thu hoạch ngay tại vườn hữu cơ của resort, cung cấp nguồn dinh dưỡng sạch khởi đầu ngày mới.
          - generic [ref=e296]:
            - generic [ref=e297]: "03"
            - generic [ref=e298]:
              - generic [ref=e299]:
                - generic [ref=e300]: ⏱ 14:00
                - generic [ref=e301]: Spa Trị Liệu Phục Hồi Thể Chất
              - heading "Liệu Trình Tắm Thảo Dược & Ngâm Khoáng" [level=3] [ref=e302]
              - paragraph [ref=e303]: Lá thuốc Dao Đỏ đun trong nồi đồng kết hợp bùn khoáng nóng thiên nhiên giúp thư giãn cơ sâu, đào thải kim loại nặng qua da.
          - generic [ref=e305]:
            - generic [ref=e306]: "04"
            - generic [ref=e307]:
              - generic [ref=e308]:
                - generic [ref=e309]: ⏱ 17:30
                - generic [ref=e310]: Thực Hành Chánh Niệm
              - heading "Trà Chiều Hoàng Hôn Thung Lũng" [level=3] [ref=e311]
              - paragraph [ref=e312]: Thưởng trà hoa cúc mật ong rừng và các loại bánh yến mạch thô, ngắm hoàng hôn buông xuống thung lũng Ngũ Sơn lãng mạn.
          - generic [ref=e314]:
            - generic [ref=e315]: "05"
            - generic [ref=e316]:
              - generic [ref=e317]:
                - generic [ref=e318]: ⏱ 20:00
                - generic [ref=e319]: Organic Dinner & Sleep Therapy
              - heading "Ẩm Thực Thực Dưỡng Trị Liệu Tối" [level=3] [ref=e320]
              - paragraph [ref=e321]: Bữa tối nhẹ nhàng với súp sâm bổ lượng, cơm gạo lứt hạt sen, nuôi dưỡng hệ tiêu hóa và chuẩn bị cho giấc ngủ sâu.
      - generic [ref=e323]:
        - generic [ref=e325]:
          - generic [ref=e326]: CẢM NHẬN KHÁCH LƯU TRÚ
          - heading "Nhật Ký Trải Nghiệm Chữa Lành" [level=2] [ref=e327]
          - img [ref=e330]
          - paragraph [ref=e334]: Những bức thư cảm ơn từ những tâm hồn đã tìm lại nguồn sức sống sảng khoái và sự thư thái viên mãn tại Ngũ Sơn.
        - generic [ref=e335]:
          - generic [ref=e337]:
            - generic [ref=e338]:
              - generic [ref=e339]:
                - generic [ref=e340]: Sen Sanctuary Villa
                - generic [ref=e341]:
                  - img [ref=e342]
                  - img [ref=e344]
                  - img [ref=e346]
                  - img [ref=e348]
                  - img [ref=e350]
              - heading "\"Hành trình trọn vẹn tái sinh Thân - Tâm - Trí\"" [level=3] [ref=e352]
              - paragraph [ref=e353]: "\"Sau 3 ngày ngắt kết nối với công việc, được ngâm mình trong thảo dược lá tắm Dao Đỏ cổ truyền và thiền chuông xoay, tôi cảm giác như cơ thể mình được thanh lọc hoàn toàn. Cảm ơn sự tận tâm của đội ngũ trị liệu tại Ngũ Sơn.\""
            - generic [ref=e354]:
              - generic [ref=e355]:
                - generic [ref=e356]: Nguyễn Bích Phương
                - generic [ref=e357]: Tháng 4, 2026
              - generic [ref=e358]: Khách Thân Thiết
          - generic [ref=e360]:
            - generic [ref=e361]:
              - generic [ref=e362]:
                - generic [ref=e363]: Thông Forest Villa
                - generic [ref=e364]:
                  - img [ref=e365]
                  - img [ref=e367]
                  - img [ref=e369]
                  - img [ref=e371]
                  - img [ref=e373]
              - heading "\"Khôi phục cột sống sau nhiều năm đau nhức\"" [level=3] [ref=e375]
              - paragraph [ref=e376]: "\"Các bài tập vật lý trị liệu cột sống kết hợp máy laser chuyên dụng cùng các bữa ăn thực dưỡng giàu hydro đã làm khớp gối của tôi dịu đi rất nhiều. Đây là resort duy nhất tôi thấy tập trung sâu sắc vào trị liệu y khoa thực tế.\""
            - generic [ref=e377]:
              - generic [ref=e378]:
                - generic [ref=e379]: Trần Minh Hoàng
                - generic [ref=e380]: Tháng 5, 2026
              - generic [ref=e381]: Khách Thân Thiết
          - generic [ref=e383]:
            - generic [ref=e384]:
              - generic [ref=e385]:
                - generic [ref=e386]: Mây Valley Premium Villa
                - generic [ref=e387]:
                  - img [ref=e388]
                  - img [ref=e390]
                  - img [ref=e392]
                  - img [ref=e394]
                  - img [ref=e396]
              - heading "\"A true wellness retreat that exceeded my expectations\"" [level=3] [ref=e398]
              - paragraph [ref=e399]: "\"The sunrise yoga sessions and fresh farm-to-table organic foods were incredible. No TV, no notifications - just the sound of wind in the pine forest. My sleep quality improved instantly. I will definitely return next year.\""
            - generic [ref=e400]:
              - generic [ref=e401]:
                - generic [ref=e402]: Elizabeth Vance
                - generic [ref=e403]: Tháng 3, 2026
              - generic [ref=e404]: Khách Thân Thiết
      - generic [ref=e409]:
        - generic [ref=e410]:
          - img [ref=e411]
          - text: Royal Invitation
        - heading "Khởi Đầu Hành Trình Tái Sinh Sức Khỏe" [level=2] [ref=e413]:
          - text: Khởi Đầu Hành Trình
          - text: Tái Sinh Sức Khỏe
        - img [ref=e416]
        - paragraph [ref=e420]: Chọn biệt thự nghỉ dưỡng lý tưởng bên sườn đồi, lên lịch trình spa trị liệu cá nhân hóa và các buổi thiền định chuyên sâu. Mọi đặc quyền cao cấp nhất đang đón chờ hành trình chữa lành của quý khách.
        - link "Đặt biệt thự & Liệu trình trị liệu" [ref=e422] [cursor=pointer]:
          - /url: /dat-lich
          - img [ref=e423]
          - text: Đặt biệt thự & Liệu trình trị liệu
        - generic [ref=e425]:
          - generic [ref=e426]:
            - img [ref=e427]
            - generic [ref=e430]: Bảo mật giao dịch tuyệt đối
          - generic [ref=e431]:
            - img [ref=e432]
            - generic [ref=e435]: Lộ trình cá nhân hóa 1:1
          - generic [ref=e436]:
            - img [ref=e437]
            - generic [ref=e440]: Hoàn hủy phòng linh hoạt 48h
  - contentinfo [ref=e441]:
    - generic [ref=e444]:
      - generic [ref=e445]:
        - generic [ref=e446]:
          - generic [ref=e447]:
            - img [ref=e449]
            - generic [ref=e452]: Ngũ Sơn Resort
          - paragraph [ref=e453]: Nơi kết hợp tinh hoa của thiên nhiên núi rừng và các liệu pháp trị liệu cổ truyền, giúp khơi nguồn sức sống mới và nuôi dưỡng tâm hồn bạn.
          - generic [ref=e454]:
            - link "Facebook" [ref=e455] [cursor=pointer]:
              - /url: "#"
              - img [ref=e456]
            - link "Instagram" [ref=e458] [cursor=pointer]:
              - /url: "#"
              - img [ref=e459]
            - link "Youtube" [ref=e462] [cursor=pointer]:
              - /url: "#"
              - img [ref=e463]
        - generic [ref=e466]:
          - heading "Khám Phá" [level=4] [ref=e467]
          - list [ref=e468]:
            - listitem [ref=e469]:
              - link "Trang chủ" [ref=e470] [cursor=pointer]:
                - /url: /
            - listitem [ref=e471]:
              - link "Liệu Trình Chữa Lành" [ref=e472] [cursor=pointer]:
                - /url: /#services
            - listitem [ref=e473]:
              - link "Phòng nghỉ" [ref=e474] [cursor=pointer]:
                - /url: /phong-o
            - listitem [ref=e475]:
              - link "Đặt lịch" [ref=e476] [cursor=pointer]:
                - /url: /dat-lich
        - generic [ref=e477]:
          - heading "Liệu Trình Chữa Lành" [level=4] [ref=e478]
          - list [ref=e479]:
            - listitem [ref=e480]: Ẩm thực thực dưỡng organic
            - listitem [ref=e481]: Massage & Spa thảo dược
            - listitem [ref=e482]: Yoga thở & Thiền định phục hồi
            - listitem [ref=e483]: Vật lý trị liệu cột sống
        - generic [ref=e484]:
          - heading "Liên Hệ" [level=4] [ref=e485]
          - list [ref=e486]:
            - listitem [ref=e487]:
              - img [ref=e488]
              - generic [ref=e491]: Thung Lũng Ngũ Sơn, Xã Hòa Ninh, Huyện Hòa Vang, Đà Nẵng
            - listitem [ref=e492]:
              - img [ref=e493]
              - generic [ref=e495]: 1900 8888 (Hotline 24/7)
            - listitem [ref=e496]:
              - img [ref=e497]
              - generic [ref=e500]: info@ngusonresort.com.vn
      - generic [ref=e501]:
        - paragraph [ref=e502]: © 2026 Ngũ Sơn Resort. Tất cả các quyền được bảo lưu.
        - generic [ref=e503]:
          - link "Chính sách bảo mật" [ref=e504] [cursor=pointer]:
            - /url: "#"
          - link "Điều khoản dịch vụ" [ref=e505] [cursor=pointer]:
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
> 18  |     await expect(page.locator('header, nav')).toBeVisible();
      |                                               ^ Error: expect(locator).toBeVisible() failed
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
  78  |     await expect(page.locator('header, nav')).toBeVisible();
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
```