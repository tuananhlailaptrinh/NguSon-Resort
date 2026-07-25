# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: public_pages.spec.ts >> 💆 SYS-PUBLIC: Trang Spa >> TC-SPA-02: Header và footer tồn tại trên trang Spa
- Location: e2e\public_pages.spec.ts:140:7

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
      - generic [ref=e42]:
        - img "Resort Spa Services background" [ref=e44]
        - generic [ref=e46]:
          - generic [ref=e47]: Khơi Nguồn Sinh Khí · Trị Liệu Tự Nhiên
          - heading "Gói Trị Liệu Đặc Trưng" [level=1] [ref=e48]
          - paragraph [ref=e49]: Trải nghiệm các liệu trình spa thảo dược, yoga phục hồi và trị liệu chuyên sâu được thiết kế riêng cho kỳ nghỉ dưỡng của bạn.
      - generic [ref=e51]:
        - generic [ref=e53]:
          - button "Tất cả các gói" [ref=e54] [cursor=pointer]:
            - img [ref=e55]
            - text: Tất cả các gói
          - button "Gói Spa đặc trưng" [ref=e58] [cursor=pointer]:
            - img [ref=e59]
            - text: Gói Spa đặc trưng
          - button "Gói Yoga phục hồi" [ref=e61] [cursor=pointer]:
            - img [ref=e62]
            - text: Gói Yoga phục hồi
          - button "Gói Trị liệu chuyên sâu" [ref=e64] [cursor=pointer]:
            - img [ref=e65]
            - text: Gói Trị liệu chuyên sâu
          - button "Dịch vụ trẻ em" [ref=e67] [cursor=pointer]:
            - img [ref=e68]
            - text: Dịch vụ trẻ em
        - generic [ref=e71]:
          - generic [ref=e72]:
            - generic:
              - img
            - textbox "Tìm tên gói, dịch vụ..." [ref=e73]
          - combobox [ref=e75] [cursor=pointer]:
            - option "Giá tối thiểu (Tất cả)" [selected]
            - option "Từ 1.000.000 đ"
            - option "Từ 2.000.000 đ"
            - option "Từ 3.000.000 đ"
            - option "Từ 5.000.000 đ"
          - combobox [ref=e77] [cursor=pointer]:
            - option "Giá tối đa (Tất cả)" [selected]
            - option "Đến 2.000.000 đ"
            - option "Đến 3.000.000 đ"
            - option "Đến 5.000.000 đ"
            - option "Đến 8.000.000 đ"
          - combobox [ref=e79] [cursor=pointer]:
            - option "Số ngày tối đa (Tất cả)" [selected]
            - option "Trong 1 ngày"
            - option "Tối đa 2 ngày"
            - option "Tối đa 4 ngày"
            - option "Tối đa 7 ngày"
      - generic [ref=e82]:
        - generic [ref=e83]:
          - generic [ref=e84]:
            - img [ref=e86]
            - generic [ref=e89]:
              - heading "Gói Spa & Thư Giãn Đặc Trưng" [level=3] [ref=e90]
              - generic [ref=e91]: 6 gói
          - paragraph [ref=e92]: Khơi nguồn năng lượng tươi mới với các liệu trình xông hơi đá muối hồng ngoại, tắm khoáng Onsen, ngâm thảo dược cổ truyền và liệu pháp massage đá muối nóng Himalaya chuyên sâu.
          - generic [ref=e93]:
            - generic [ref=e95] [cursor=pointer]:
              - generic [ref=e96]:
                - generic [ref=e97]:
                  - img "Gói Suối Khoáng Nóng Trị Liệu (Onsen Healing)" [ref=e98]
                  - generic [ref=e101]: 1 ngày
                  - generic [ref=e102]: Gói Spa & Thư giãn
                - heading "Gói Suối Khoáng Nóng Trị Liệu (Onsen Healing)" [level=4] [ref=e103]
                - paragraph [ref=e104]: Liệu trình ngâm tắm suối khoáng nóng kết hợp xông hơi đá muối hồng ngoại Himalaya và massage Shiatsu bấm huyệt Nhật Bản giúp kích thích lưu thông khí huyết và thư giãn sâu cơ khớp.
                - generic [ref=e105]:
                  - generic [ref=e106]: "Dịch vụ bao gồm:"
                  - list [ref=e107]:
                    - listitem [ref=e108]:
                      - img [ref=e109]
                      - generic [ref=e112]: Tắm khoáng nóng Onsen thảo dược
                    - listitem [ref=e113]:
                      - img [ref=e114]
                      - generic [ref=e117]: Xông hơi đá muối Himalaya
                    - listitem [ref=e118]:
                      - img [ref=e119]
                      - generic [ref=e122]: Massage Shiatsu bấm huyệt Nhật Bản (60 phút)
              - generic [ref=e123]:
                - generic [ref=e124]:
                  - generic [ref=e125]: Giá trọn gói
                  - text: 1.600.000 đ
                - button "Chi tiết" [ref=e126]:
                  - generic [ref=e127]: Chi tiết
                  - img [ref=e128]
            - generic [ref=e131] [cursor=pointer]:
              - generic [ref=e132]:
                - generic [ref=e133]:
                  - img "Gói Sen Vàng Tịnh Tâm (Golden Lotus)" [ref=e134]
                  - generic [ref=e137]: 1 ngày
                  - generic [ref=e138]: Gói Spa & Thư giãn
                - heading "Gói Sen Vàng Tịnh Tâm (Golden Lotus)" [level=4] [ref=e139]
                - paragraph [ref=e140]: Liệu trình chăm sóc sức khỏe lấy cảm hứng từ hoa sen Việt Nam, kết hợp bùn khoáng thiên nhiên giúp dưỡng ẩm sâu và đem lại giấc ngủ ngon lành.
                - generic [ref=e141]:
                  - generic [ref=e142]: "Dịch vụ bao gồm:"
                  - list [ref=e143]:
                    - listitem [ref=e144]:
                      - img [ref=e145]
                      - generic [ref=e148]: Massage toàn thân tinh dầu sen trắng (60 phút)
                    - listitem [ref=e149]:
                      - img [ref=e150]
                      - generic [ref=e153]: Đắp mặt nạ hạt sen tươi
                    - listitem [ref=e154]:
                      - img [ref=e155]
                      - generic [ref=e158]: Tắm bùn khoáng thiên nhiên
              - generic [ref=e159]:
                - generic [ref=e160]:
                  - generic [ref=e161]: Giá trọn gói
                  - text: 1.800.000 đ
                - button "Chi tiết" [ref=e162]:
                  - generic [ref=e163]: Chi tiết
                  - img [ref=e164]
            - generic [ref=e167] [cursor=pointer]:
              - generic [ref=e168]:
                - generic [ref=e169]:
                  - img "Gói Thư Giãn Hoàng Gia (Royal Spa Retreat)" [ref=e170]
                  - generic [ref=e173]: 2 ngày
                  - generic [ref=e174]: Gói Spa & Thư giãn
                - heading "Gói Thư Giãn Hoàng Gia (Royal Spa Retreat)" [level=4] [ref=e175]
                - paragraph [ref=e176]: Liệu trình thư giãn hoàng gia kết hợp massage tinh dầu hữu cơ thơm mát và liệu pháp đá muối nóng Himalaya giúp giải tỏa hoàn toàn mọi căng thẳng và phục hồi sinh khí.
                - generic [ref=e177]:
                  - generic [ref=e178]: "Dịch vụ bao gồm:"
                  - list [ref=e179]:
                    - listitem [ref=e180]:
                      - img [ref=e181]
                      - generic [ref=e184]: Massage đá muối nóng Himalaya (90 phút)
                    - listitem [ref=e185]:
                      - img [ref=e186]
                      - generic [ref=e189]: Xông hơi thảo dược hoàng cung
                    - listitem [ref=e190]:
                      - img [ref=e191]
                      - generic [ref=e194]: Ngâm chân thảo dược & trà dưỡng nhan
              - generic [ref=e195]:
                - generic [ref=e196]:
                  - generic [ref=e197]: Giá trọn gói
                  - text: 2.000.000 đ
                - button "Chi tiết" [ref=e198]:
                  - generic [ref=e199]: Chi tiết
                  - img [ref=e200]
            - generic [ref=e203] [cursor=pointer]:
              - generic [ref=e204]:
                - generic [ref=e205]:
                  - img "Gói Thảo Mộc Bản Địa (Sensory Herb Journey)" [ref=e206]
                  - generic [ref=e209]: 2 ngày
                  - generic [ref=e210]: Gói Spa & Thư giãn
                - heading "Gói Thảo Mộc Bản Địa (Sensory Herb Journey)" [level=4] [ref=e211]
                - paragraph [ref=e212]: Liệu trình chăm sóc cơ thể đa giác quan sử dụng thảo dược bản địa tươi mát thu hoạch tại vườn hữu cơ của resort, kết hợp chườm nóng và massage bằng dầu dừa nguyên chất ép lạnh.
                - generic [ref=e213]:
                  - generic [ref=e214]: "Dịch vụ bao gồm:"
                  - list [ref=e215]:
                    - listitem [ref=e216]:
                      - img [ref=e217]
                      - generic [ref=e220]: Tẩy tế bào chết bằng bã cà phê & mật ong
                    - listitem [ref=e221]:
                      - img [ref=e222]
                      - generic [ref=e225]: Chườm túi thảo dược tươi ấm nóng
                    - listitem [ref=e226]:
                      - img [ref=e227]
                      - generic [ref=e230]: Massage dầu dừa tự nhiên ép lạnh
              - generic [ref=e231]:
                - generic [ref=e232]:
                  - generic [ref=e233]: Giá trọn gói
                  - text: 2.200.000 đ
                - button "Chi tiết" [ref=e234]:
                  - generic [ref=e235]: Chi tiết
                  - img [ref=e236]
            - generic [ref=e239] [cursor=pointer]:
              - generic [ref=e240]:
                - generic [ref=e241]:
                  - img "Gói Hương Trầm Trị Liệu & Trẻ Hóa" [ref=e242]
                  - generic [ref=e245]: 2 ngày
                  - generic [ref=e246]: Gói Spa & Thư giãn
                - heading "Gói Hương Trầm Trị Liệu & Trẻ Hóa" [level=4] [ref=e247]
                - paragraph [ref=e248]: Trải nghiệm sang trọng kết hợp hương trầm tự nhiên Ngũ Sơn và tinh dầu thông đỏ quý hiếm, kích thích tuần hoàn và mang đến làn da tươi trẻ rạng ngời.
                - generic [ref=e249]:
                  - generic [ref=e250]: "Dịch vụ bao gồm:"
                  - list [ref=e251]:
                    - listitem [ref=e252]:
                      - img [ref=e253]
                      - generic [ref=e256]: Massage hương trầm tự nhiên (75 phút)
                    - listitem [ref=e257]:
                      - img [ref=e258]
                      - generic [ref=e261]: Chăm sóc da mặt thảo dược chuyên sâu
                    - listitem [ref=e262]:
                      - img [ref=e263]
                      - generic [ref=e266]: Trị liệu massage đầu kiểu Nhật
              - generic [ref=e267]:
                - generic [ref=e268]:
                  - generic [ref=e269]: Giá trọn gói
                  - text: 2.400.000 đ
                - button "Chi tiết" [ref=e270]:
                  - generic [ref=e271]: Chi tiết
                  - img [ref=e272]
            - generic [ref=e275] [cursor=pointer]:
              - generic [ref=e276]:
                - generic [ref=e277]:
                  - img "Gói Thanh Lọc & Giải Độc Cơ Thể (Premium Detox)" [ref=e278]
                  - generic [ref=e281]: 5 ngày
                  - generic [ref=e282]: Gói Spa & Thư giãn
                - heading "Gói Thanh Lọc & Giải Độc Cơ Thể (Premium Detox)" [level=4] [ref=e283]
                - paragraph [ref=e284]: Hành trình thanh lọc cơ thể toàn diện 5 ngày 4 đêm. Thải độc tố, tái tạo tế bào qua chế độ thực dưỡng lành mạnh kết hợp thủy liệu pháp đại tràng.
                - generic [ref=e285]:
                  - generic [ref=e286]: "Dịch vụ bao gồm:"
                  - list [ref=e287]:
                    - listitem [ref=e288]:
                      - img [ref=e289]
                      - generic [ref=e292]: Thực đơn nước ép & chay thực dưỡng
                    - listitem [ref=e293]:
                      - img [ref=e294]
                      - generic [ref=e297]: Thủy liệu pháp đại tràng thanh lọc
                    - listitem [ref=e298]:
                      - img [ref=e299]
                      - generic [ref=e302]: Tắm khoáng nóng & xông hơi đá muối
              - generic [ref=e303]:
                - generic [ref=e304]:
                  - generic [ref=e305]: Giá trọn gói
                  - text: 5.200.000 đ
                - button "Chi tiết" [ref=e306]:
                  - generic [ref=e307]: Chi tiết
                  - img [ref=e308]
        - generic [ref=e310]:
          - generic [ref=e311]:
            - img [ref=e313]
            - generic [ref=e315]:
              - heading "Gói Yoga & Thiền Định Phục Hồi" [level=3] [ref=e316]
              - generic [ref=e317]: 6 gói
          - paragraph [ref=e318]: Tìm lại sự thanh tịnh trong tâm hồn bên rừng thông yên tĩnh. Khóa tu dưỡng với các kỹ thuật thở Pranayama, thiền hành, phục hồi luân xa bằng trị liệu chuông xoay Tây Tạng.
          - generic [ref=e319]:
            - generic [ref=e321] [cursor=pointer]:
              - generic [ref=e322]:
                - generic [ref=e323]:
                  - img "Yoga Đón Bình Minh (Sunrise Yoga Retreat)" [ref=e324]
                  - generic [ref=e327]: 2 ngày
                  - generic [ref=e328]: Gói Yoga phục hồi
                - heading "Yoga Đón Bình Minh (Sunrise Yoga Retreat)" [level=4] [ref=e329]
                - paragraph [ref=e330]: Đánh thức mọi giác quan buổi sáng bên hồ nước tĩnh lặng của resort với chuỗi động tác chào mặt trời, thực hành kỹ thuật thở thanh lọc cơ thể Pranayama và thiền định ngắn.
                - generic [ref=e331]:
                  - generic [ref=e332]: "Dịch vụ bao gồm:"
                  - list [ref=e333]:
                    - listitem [ref=e334]:
                      - img [ref=e335]
                      - generic [ref=e338]: 3 buổi tập Yoga đón bình minh bên hồ
                    - listitem [ref=e339]:
                      - img [ref=e340]
                      - generic [ref=e343]: Kỹ thuật thở thanh lọc Pranayama nâng cao
                    - listitem [ref=e344]:
                      - img [ref=e345]
                      - generic [ref=e348]: Bữa sáng dinh dưỡng thực dưỡng sau tập
              - generic [ref=e349]:
                - generic [ref=e350]:
                  - generic [ref=e351]: Giá trọn gói
                  - text: 1.500.000 đ
                - button "Chi tiết" [ref=e352]:
                  - generic [ref=e353]: Chi tiết
                  - img [ref=e354]
            - generic [ref=e357] [cursor=pointer]:
              - generic [ref=e358]:
                - generic [ref=e359]:
                  - img "Khóa Thiền Tịnh Khẩu & Tắm Rừng (Silent Zen)" [ref=e360]
                  - generic [ref=e363]: 2 ngày
                  - generic [ref=e364]: Gói Yoga phục hồi
                - heading "Khóa Thiền Tịnh Khẩu & Tắm Rừng (Silent Zen)" [level=4] [ref=e365]
                - paragraph [ref=e366]: Khóa trải nghiệm im lặng tuyệt đối trong 2 ngày, kết nối sâu sắc với tự nhiên qua liệu pháp tắm rừng (Shinrin-yoku) và thiền chuông xoay.
                - generic [ref=e367]:
                  - generic [ref=e368]: "Dịch vụ bao gồm:"
                  - list [ref=e369]:
                    - listitem [ref=e370]:
                      - img [ref=e371]
                      - generic [ref=e374]: Hướng dẫn tắm rừng Shinrin-yoku
                    - listitem [ref=e375]:
                      - img [ref=e376]
                      - generic [ref=e379]: Thiền trà tĩnh tâm bên suối
                    - listitem [ref=e380]:
                      - img [ref=e381]
                      - generic [ref=e384]: Trị liệu âm thanh bằng chuông xoay
              - generic [ref=e385]:
                - generic [ref=e386]:
                  - generic [ref=e387]: Giá trọn gói
                  - text: 2.000.000 đ
                - button "Chi tiết" [ref=e388]:
                  - generic [ref=e389]: Chi tiết
                  - img [ref=e390]
            - generic [ref=e393] [cursor=pointer]:
              - generic [ref=e394]:
                - generic [ref=e395]:
                  - img "Gói Yoga Thiền Định Cho Giấc Ngủ (Sleep Well)" [ref=e396]
                  - generic [ref=e399]: 3 ngày
                  - generic [ref=e400]: Gói Yoga phục hồi
                - heading "Gói Yoga Thiền Định Cho Giấc Ngủ (Sleep Well)" [level=4] [ref=e401]
                - paragraph [ref=e402]: Liệu trình đặc trị mất ngủ, kết hợp lớp tập Yoga phục hồi nhẹ nhàng buổi tối và thực hành Yoga Nidra (thiền ngủ) để làm dịu hệ thần kinh.
                - generic [ref=e403]:
                  - generic [ref=e404]: "Dịch vụ bao gồm:"
                  - list [ref=e405]:
                    - listitem [ref=e406]:
                      - img [ref=e407]
                      - generic [ref=e410]: Huấn luyện thiền giấc ngủ Yoga Nidra
                    - listitem [ref=e411]:
                      - img [ref=e412]
                      - generic [ref=e415]: Massage body tinh dầu oải hương
                    - listitem [ref=e416]:
                      - img [ref=e417]
                      - generic [ref=e420]: Trà thảo mộc an thần trước khi ngủ
              - generic [ref=e421]:
                - generic [ref=e422]:
                  - generic [ref=e423]: Giá trọn gói
                  - text: 2.800.000 đ
                - button "Chi tiết" [ref=e424]:
                  - generic [ref=e425]: Chi tiết
                  - img [ref=e426]
            - generic [ref=e429] [cursor=pointer]:
              - generic [ref=e430]:
                - generic [ref=e431]:
                  - img "Khóa Thiền Sound Bath & Cân Bằng Luân Xa" [ref=e432]
                  - generic [ref=e435]: 3 ngày
                  - generic [ref=e436]: Gói Yoga phục hồi
                - heading "Khóa Thiền Sound Bath & Cân Bằng Luân Xa" [level=4] [ref=e437]
                - paragraph [ref=e438]: Sử dụng liệu pháp âm thanh cộng hưởng tần số cao của chuông xoay pha lê kết hợp các tư thế yoga phục hồi nhẹ nhàng để đả thông bế tắc ở 7 luân xa chính.
                - generic [ref=e439]:
                  - generic [ref=e440]: "Dịch vụ bao gồm:"
                  - list [ref=e441]:
                    - listitem [ref=e442]:
                      - img [ref=e443]
                      - generic [ref=e446]: Liệu pháp Sound Bath bằng chuông pha lê
                    - listitem [ref=e447]:
                      - img [ref=e448]
                      - generic [ref=e451]: Lớp học Restorative Yoga phục hồi
                    - listitem [ref=e452]:
                      - img [ref=e453]
                      - generic [ref=e456]: Tư vấn kiểm tra tần số luân xa cá nhân
              - generic [ref=e457]:
                - generic [ref=e458]:
                  - generic [ref=e459]: Giá trọn gói
                  - text: 3.000.000 đ
                - button "Chi tiết" [ref=e460]:
                  - generic [ref=e461]: Chi tiết
                  - img [ref=e462]
            - generic [ref=e465] [cursor=pointer]:
              - generic [ref=e466]:
                - generic [ref=e467]:
                  - img "Yoga & Thiền Định Phục Hồi (Mindfulness Weekend)" [ref=e468]
                  - generic [ref=e471]: 3 ngày
                  - generic [ref=e472]: Gói Yoga phục hồi
                - heading "Yoga & Thiền Định Phục Hồi (Mindfulness Weekend)" [level=4] [ref=e473]
                - paragraph [ref=e474]: Khóa thiền định và yoga phục hồi tinh thần 3 ngày 2 đêm bên rừng thông. Giúp cân bằng luân xa, xoa dịu tâm trí và tái tạo năng lượng tích cực.
                - generic [ref=e475]:
                  - generic [ref=e476]: "Dịch vụ bao gồm:"
                  - list [ref=e477]:
                    - listitem [ref=e478]:
                      - img [ref=e479]
                      - generic [ref=e482]: Lớp học Hatha Yoga cá nhân hóa 1-1
                    - listitem [ref=e483]:
                      - img [ref=e484]
                      - generic [ref=e487]: Thiền hành & Thiền chuông xoay Tây Tạng
                    - listitem [ref=e488]:
                      - img [ref=e489]
                      - generic [ref=e492]: Tư vấn dinh dưỡng & lối sống lành mạnh
              - generic [ref=e493]:
                - generic [ref=e494]:
                  - generic [ref=e495]: Giá trọn gói
                  - text: 3.500.000 đ
                - button "Chi tiết" [ref=e496]:
                  - generic [ref=e497]: Chi tiết
                  - img [ref=e498]
            - generic [ref=e501] [cursor=pointer]:
              - generic [ref=e502]:
                - generic [ref=e503]:
                  - img "Gói Yoga Cân Bằng Năng Lượng (Energy Balance)" [ref=e504]
                  - generic [ref=e507]: 4 ngày
                  - generic [ref=e508]: Gói Yoga phục hồi
                - heading "Gói Yoga Cân Bằng Năng Lượng (Energy Balance)" [level=4] [ref=e509]
                - paragraph [ref=e510]: Huấn luyện Yoga nâng cao kết hợp Vinyasa Yoga năng động và các kỹ thuật hít thở sâu, hỗ trợ giải phóng năng lượng tắc nghẽn ở các cơ cốt lõi.
                - generic [ref=e511]:
                  - generic [ref=e512]: "Dịch vụ bao gồm:"
                  - list [ref=e513]:
                    - listitem [ref=e514]:
                      - img [ref=e515]
                      - generic [ref=e518]: 3 buổi tập Vinyasa Yoga dòng chảy
                    - listitem [ref=e519]:
                      - img [ref=e520]
                      - generic [ref=e523]: Tập thở kiểm soát năng lượng Pranayama
                    - listitem [ref=e524]:
                      - img [ref=e525]
                      - generic [ref=e528]: Tắm khoáng phục hồi cơ bắp
              - generic [ref=e529]:
                - generic [ref=e530]:
                  - generic [ref=e531]: Giá trọn gói
                  - text: 4.200.000 đ
                - button "Chi tiết" [ref=e532]:
                  - generic [ref=e533]: Chi tiết
                  - img [ref=e534]
        - generic [ref=e536]:
          - generic [ref=e537]:
            - img [ref=e539]
            - generic [ref=e541]:
              - heading "Gói Trị Liệu Chuyên Môn Chuyên Sâu" [level=3] [ref=e542]
              - generic [ref=e543]: 7 gói
          - paragraph [ref=e544]: Liệu pháp điều trị cột sống, đau vai gáy và phục hồi chấn thương được tư vấn trực tiếp bởi bác sĩ chuyên khoa. Kết hợp nắn chỉnh Chiropractic và công nghệ xung điện phục hồi.
          - generic [ref=e545]:
            - generic [ref=e547] [cursor=pointer]:
              - generic [ref=e548]:
                - generic [ref=e549]:
                  - img "Trị Liệu Cổ Vai Gáy Chuyên Sâu (Deep Healing)" [ref=e550]
                  - generic [ref=e553]: 1 ngày
                  - generic [ref=e554]: Gói Trị liệu chuyên môn
                - heading "Trị Liệu Cổ Vai Gáy Chuyên Sâu (Deep Healing)" [level=4] [ref=e555]
                - paragraph [ref=e556]: Liệu pháp đặc trị đau mỏi cổ vai gáy kinh niên cho giới văn phòng, sử dụng kỹ thuật ấn huyệt Đông y kết hợp túi chườm thảo dược nóng.
                - generic [ref=e557]:
                  - generic [ref=e558]: "Dịch vụ bao gồm:"
                  - list [ref=e559]:
                    - listitem [ref=e560]:
                      - img [ref=e561]
                      - generic [ref=e564]: Ấn huyệt đả thông kinh lạc cổ vai gáy (75 phút)
                    - listitem [ref=e565]:
                      - img [ref=e566]
                      - generic [ref=e569]: Chườm thảo dược ngải cứu nóng
                    - listitem [ref=e570]:
                      - img [ref=e571]
                      - generic [ref=e574]: Ngâm chân thảo dược gừng tươi
              - generic [ref=e575]:
                - generic [ref=e576]:
                  - generic [ref=e577]: Giá trọn gói
                  - text: 1.200.000 đ
                - button "Chi tiết" [ref=e578]:
                  - generic [ref=e579]: Chi tiết
                  - img [ref=e580]
            - generic [ref=e583] [cursor=pointer]:
              - generic [ref=e584]:
                - generic [ref=e585]:
                  - img "Phục Hồi Thần Kinh & Giải Tỏa Stress Cực Hạn" [ref=e586]
                  - generic [ref=e589]: 3 ngày
                  - generic [ref=e590]: Gói Trị liệu chuyên môn
                - heading "Phục Hồi Thần Kinh & Giải Tỏa Stress Cực Hạn" [level=4] [ref=e591]
                - paragraph [ref=e592]: Liệu trình kết hợp y học cổ truyền Đông y như châm cứu ngải cứu vùng đầu cổ gáy, massage ấn huyệt phản xạ cơ bàn chân và ngâm bồn tắm thuốc Dao đỏ giúp giải phóng căng thẳng tâm lý.
                - generic [ref=e593]:
                  - generic [ref=e594]: "Dịch vụ bao gồm:"
                  - list [ref=e595]:
                    - listitem [ref=e596]:
                      - img [ref=e597]
                      - generic [ref=e600]: Châm cứu ngải thảo dược ấm đầu cổ gáy
                    - listitem [ref=e601]:
                      - img [ref=e602]
                      - generic [ref=e605]: Massage bấm huyệt phản xạ lòng bàn tay/bàn chân
                    - listitem [ref=e606]:
                      - img [ref=e607]
                      - generic [ref=e610]: Ngâm bồn tắm gỗ sồi thuốc Dao Đỏ thảo dược
              - generic [ref=e611]:
                - generic [ref=e612]:
                  - generic [ref=e613]: Giá trọn gói
                  - text: 3.200.000 đ
                - button "Chi tiết" [ref=e614]:
                  - generic [ref=e615]: Chi tiết
                  - img [ref=e616]
            - generic [ref=e619] [cursor=pointer]:
              - generic [ref=e620]:
                - generic [ref=e621]:
                  - img "Phục Hồi Chấn Thương & Giãn Cơ Thể Thao" [ref=e622]
                  - generic [ref=e625]: 3 ngày
                  - generic [ref=e626]: Gói Trị liệu chuyên môn
                - heading "Phục Hồi Chấn Thương & Giãn Cơ Thể Thao" [level=4] [ref=e627]
                - paragraph [ref=e628]: Dành riêng cho những người hoạt động thể thao cường độ cao, giúp thư giãn cơ sâu bằng máy sóng xung kích và giải tỏa axit lactic.
                - generic [ref=e629]:
                  - generic [ref=e630]: "Dịch vụ bao gồm:"
                  - list [ref=e631]:
                    - listitem [ref=e632]:
                      - img [ref=e633]
                      - generic [ref=e636]: Giãn cơ sâu bằng máy sóng xung kích
                    - listitem [ref=e637]:
                      - img [ref=e638]
                      - generic [ref=e641]: Massage thể thao giải tỏa axit lactic
                    - listitem [ref=e642]:
                      - img [ref=e643]
                      - generic [ref=e646]: Ngâm bồn sục jacuzzi phục hồi
              - generic [ref=e647]:
                - generic [ref=e648]:
                  - generic [ref=e649]: Giá trọn gói
                  - text: 3.800.000 đ
                - button "Chi tiết" [ref=e650]:
                  - generic [ref=e651]: Chi tiết
                  - img [ref=e652]
            - generic [ref=e655] [cursor=pointer]:
              - generic [ref=e656]:
                - generic [ref=e657]:
                  - img "Thải Độc Hệ Bạch Huyết Toàn Diện (Lymphatic Drainage)" [ref=e658]
                  - generic [ref=e661]: 4 ngày
                  - generic [ref=e662]: Gói Trị liệu chuyên môn
                - heading "Thải Độc Hệ Bạch Huyết Toàn Diện (Lymphatic Drainage)" [level=4] [ref=e663]
                - paragraph [ref=e664]: Liệu pháp kích thích tuần lưu thông bạch huyết cơ thể nhằm tăng cường hệ thống miễn dịch, giải quyết tình trạng ứ dịch và đào thải độc tố tích tụ.
                - generic [ref=e665]:
                  - generic [ref=e666]: "Dịch vụ bao gồm:"
                  - list [ref=e667]:
                    - listitem [ref=e668]:
                      - img [ref=e669]
                      - generic [ref=e672]: Massage dẫn lưu cơ học hệ bạch huyết toàn diện
                    - listitem [ref=e673]:
                      - img [ref=e674]
                      - generic [ref=e677]: Liệu pháp quấn nóng thải độc cơ thể bằng tảo biển
                    - listitem [ref=e678]:
                      - img [ref=e679]
                      - generic [ref=e682]: Thực đơn nước ép detox hữu cơ hàng ngày
              - generic [ref=e683]:
                - generic [ref=e684]:
                  - generic [ref=e685]: Giá trọn gói
                  - text: 4.100.000 đ
                - button "Chi tiết" [ref=e686]:
                  - generic [ref=e687]: Chi tiết
                  - img [ref=e688]
            - generic [ref=e691] [cursor=pointer]:
              - generic [ref=e692]:
                - generic [ref=e693]:
                  - img "Nắn Chỉnh Cột Sống & Vật Lý Trị Liệu" [ref=e694]
                  - generic [ref=e697]: 4 ngày
                  - generic [ref=e698]: Gói Trị liệu chuyên môn
                - heading "Nắn Chỉnh Cột Sống & Vật Lý Trị Liệu" [level=4] [ref=e699]
                - paragraph [ref=e700]: Gói trị liệu chuyên sâu phục hồi cột sống 4 ngày 3 đêm, chẩn đoán bởi bác sĩ chuyên khoa xương khớp kết hợp nắn chỉnh cơ Chiropractic.
                - generic [ref=e701]:
                  - generic [ref=e702]: "Dịch vụ bao gồm:"
                  - list [ref=e703]:
                    - listitem [ref=e704]:
                      - img [ref=e705]
                      - generic [ref=e708]: Khám chẩn đoán cột sống bởi bác sĩ chuyên khoa
                    - listitem [ref=e709]:
                      - img [ref=e710]
                      - generic [ref=e713]: 2 buổi nắn chỉnh cột sống Chiropractic
                    - listitem [ref=e714]:
                      - img [ref=e715]
                      - generic [ref=e718]: Tập phục hồi chức năng cơ cốt lõi
              - generic [ref=e719]:
                - generic [ref=e720]:
                  - generic [ref=e721]: Giá trọn gói
                  - text: 4.800.000 đ
                - button "Chi tiết" [ref=e722]:
                  - generic [ref=e723]: Chi tiết
                  - img [ref=e724]
            - generic [ref=e727] [cursor=pointer]:
              - generic [ref=e728]:
                - generic [ref=e729]:
                  - img "Điều Trị Đau Cột Sống & Thắt Lưng Chuyên Sâu" [ref=e730]
                  - generic [ref=e733]: 5 ngày
                  - generic [ref=e734]: Gói Trị liệu chuyên môn
                - heading "Điều Trị Đau Cột Sống & Thắt Lưng Chuyên Sâu" [level=4] [ref=e735]
                - paragraph [ref=e736]: Hành trình điều trị chuyên biệt cho người thoát vị đĩa đệm, thoái hóa cột sống bằng công nghệ xung điện hiện đại, nắn chỉnh Chiropractic cột sống thắt lưng và bài tập phục hồi cơ cốt lõi chuyên sâu.
                - generic [ref=e737]:
                  - generic [ref=e738]: "Dịch vụ bao gồm:"
                  - list [ref=e739]:
                    - listitem [ref=e740]:
                      - img [ref=e741]
                      - generic [ref=e744]: Châm cứu & Xung điện phục hồi xung thần kinh
                    - listitem [ref=e745]:
                      - img [ref=e746]
                      - generic [ref=e749]: Nắn chỉnh Chiropractic chuyên khoa cột sống
                    - listitem [ref=e750]:
                      - img [ref=e751]
                      - generic [ref=e754]: Bài tập phục hồi nhóm cơ lưng & cơ bụng dưới
              - generic [ref=e755]:
                - generic [ref=e756]:
                  - generic [ref=e757]: Giá trọn gói
                  - text: 5.800.000 đ
                - button "Chi tiết" [ref=e758]:
                  - generic [ref=e759]: Chi tiết
                  - img [ref=e760]
            - generic [ref=e763] [cursor=pointer]:
              - generic [ref=e764]:
                - generic [ref=e765]:
                  - img "Gói Giảm Cân & Thon Gọn Dáng Vóc (Slimming)" [ref=e766]
                  - generic [ref=e769]: 7 ngày
                  - generic [ref=e770]: Gói Trị liệu chuyên môn
                - heading "Gói Giảm Cân & Thon Gọn Dáng Vóc (Slimming)" [level=4] [ref=e771]
                - paragraph [ref=e772]: Hành trình thon gọn vóc dáng khoa học 7 ngày 6 đêm. Bao gồm huấn luyện thể chất PT 1-1 chuyên sâu và tư vấn chế độ dinh dưỡng lành mạnh.
                - generic [ref=e773]:
                  - generic [ref=e774]: "Dịch vụ bao gồm:"
                  - list [ref=e775]:
                    - listitem [ref=e776]:
                      - img [ref=e777]
                      - generic [ref=e780]: Tư vấn dinh dưỡng từ chuyên gia
                    - listitem [ref=e781]:
                      - img [ref=e782]
                      - generic [ref=e785]: Tập luyện PT 1-1 đốt mỡ cá nhân hóa
                    - listitem [ref=e786]:
                      - img [ref=e787]
                      - generic [ref=e790]: Massage bùn nóng hóa lỏng mỡ thừa
              - generic [ref=e791]:
                - generic [ref=e792]:
                  - generic [ref=e793]: Giá trọn gói
                  - text: 8.500.000 đ
                - button "Chi tiết" [ref=e794]:
                  - generic [ref=e795]: Chi tiết
                  - img [ref=e796]
        - generic [ref=e798]:
          - generic [ref=e799]:
            - img [ref=e801]
            - generic [ref=e804]:
              - heading "Dịch Vụ & Trị Liệu Trẻ Em" [level=3] [ref=e805]
              - generic [ref=e806]: 4 gói
          - paragraph [ref=e807]: Bao gồm khu vui chơi giải trí, công viên nước và các liệu trình ngâm tắm thảo dược Dao Đỏ, massage tinh dầu tràm kháng khuẩn giúp trẻ thư giãn, nâng cao thể trạng.
          - generic [ref=e808]:
            - generic [ref=e810] [cursor=pointer]:
              - generic [ref=e811]:
                - generic [ref=e812]:
                  - img "Vé Khu Vui Chơi Trẻ Em" [ref=e813]
                  - generic [ref=e816]: 1 ngày
                  - generic [ref=e817]: Dịch vụ trẻ em
                - heading "Vé Khu Vui Chơi Trẻ Em" [level=4] [ref=e818]
                - paragraph [ref=e819]: Bao gồm công viên nước và tất cả các trò chơi trẻ em hay chơi với trị giá là 500k.
                - generic [ref=e820]:
                  - generic [ref=e821]: "Dịch vụ bao gồm:"
                  - list [ref=e822]:
                    - listitem [ref=e823]:
                      - img [ref=e824]
                      - generic [ref=e827]: Vé vào cổng công viên nước
                    - listitem [ref=e828]:
                      - img [ref=e829]
                      - generic [ref=e832]: Trò chơi trẻ em đa dạng
                    - listitem [ref=e833]:
                      - img [ref=e834]
                      - generic [ref=e837]: Đảm bảo an toàn cho bé
              - generic [ref=e838]:
                - generic [ref=e839]:
                  - generic [ref=e840]: Giá trọn gói
                  - text: 400.000 đ
                - button "Chi tiết" [ref=e841]:
                  - generic [ref=e842]: Chi tiết
                  - img [ref=e843]
            - generic [ref=e846] [cursor=pointer]:
              - generic [ref=e847]:
                - generic [ref=e848]:
                  - img "Gói Tắm lá thuốc Dao Đỏ cho trẻ (5-12 tuổi)" [ref=e849]
                  - generic [ref=e852]: 1 ngày
                  - generic [ref=e853]: Dịch vụ trẻ em
                - heading "Gói Tắm lá thuốc Dao Đỏ cho trẻ (5-12 tuổi)" [level=4] [ref=e854]
                - paragraph [ref=e855]: Liệu trình ngâm tắm lá thuốc Dao Đỏ thảo dược thiên nhiên ôn hòa giúp bé tăng cường sức đề kháng và có giấc ngủ sâu hơn. (Giảm 30% so với người lớn)
                - generic [ref=e856]:
                  - generic [ref=e857]: "Dịch vụ bao gồm:"
                  - list [ref=e858]:
                    - listitem [ref=e859]:
                      - img [ref=e860]
                      - generic [ref=e863]: Tắm lá thuốc Dao Đỏ cho trẻ (5-12 tuổi)
                    - listitem [ref=e864]:
                      - img [ref=e865]
                      - generic [ref=e868]: Massage đầu vai cổ nhẹ nhàng
                    - listitem [ref=e869]:
                      - img [ref=e870]
                      - generic [ref=e873]: Trà thảo dược mật ong thanh nhiệt
              - generic [ref=e874]:
                - generic [ref=e875]:
                  - generic [ref=e876]: Giá trọn gói
                  - text: 420.000 đ
                - button "Chi tiết" [ref=e877]:
                  - generic [ref=e878]: Chi tiết
                  - img [ref=e879]
            - generic [ref=e882] [cursor=pointer]:
              - generic [ref=e883]:
                - generic [ref=e884]:
                  - img "Gói Massage toàn thân tinh dầu tràm kháng khuẩn (5-12 tuổi)" [ref=e885]
                  - generic [ref=e888]: 1 ngày
                  - generic [ref=e889]: Dịch vụ trẻ em
                - heading "Gói Massage toàn thân tinh dầu tràm kháng khuẩn (5-12 tuổi)" [level=4] [ref=e890]
                - paragraph [ref=e891]: Liệu trình massage nhẹ nhàng kết hợp tinh dầu tràm gió kháng khuẩn giúp làm ấm cơ thể và bảo vệ hệ hô hấp cho bé. (Giảm 30% so với người lớn)
                - generic [ref=e892]:
                  - generic [ref=e893]: "Dịch vụ bao gồm:"
                  - list [ref=e894]:
                    - listitem [ref=e895]:
                      - img [ref=e896]
                      - generic [ref=e899]: Massage toàn thân tràm kháng khuẩn (5-12 tuổi)
                    - listitem [ref=e900]:
                      - img [ref=e901]
                      - generic [ref=e904]: Liệu pháp xông chân thảo dược
                    - listitem [ref=e905]:
                      - img [ref=e906]
                      - generic [ref=e909]: Trà gừng mật ong giữ ấm cơ thể
              - generic [ref=e910]:
                - generic [ref=e911]:
                  - generic [ref=e912]: Giá trọn gói
                  - text: 560.000 đ
                - button "Chi tiết" [ref=e913]:
                  - generic [ref=e914]: Chi tiết
                  - img [ref=e915]
            - generic [ref=e918] [cursor=pointer]:
              - generic [ref=e919]:
                - generic [ref=e920]:
                  - img "Gói Nắn chỉnh tư thế & Giãn cơ cột sống học đường (5-12 tuổi)" [ref=e921]
                  - generic [ref=e924]: 1 ngày
                  - generic [ref=e925]: Dịch vụ trẻ em
                - heading "Gói Nắn chỉnh tư thế & Giãn cơ cột sống học đường (5-12 tuổi)" [level=4] [ref=e926]
                - paragraph [ref=e927]: Liệu trình nắn chỉnh tư thế nhẹ nhàng, phòng ngừa gù lưng, cong vẹo cột sống do ngồi học sai tư thế cho trẻ em. (Giảm 30% so với người lớn)
                - generic [ref=e928]:
                  - generic [ref=e929]: "Dịch vụ bao gồm:"
                  - list [ref=e930]:
                    - listitem [ref=e931]:
                      - img [ref=e932]
                      - generic [ref=e935]: Nắn chỉnh Chiropractic học đường (5-12 tuổi)
                    - listitem [ref=e936]:
                      - img [ref=e937]
                      - generic [ref=e940]: Giãn cơ sâu kéo giãn cột sống lưng
                    - listitem [ref=e941]:
                      - img [ref=e942]
                      - generic [ref=e945]: Hướng dẫn ngồi học chuẩn y khoa
              - generic [ref=e946]:
                - generic [ref=e947]:
                  - generic [ref=e948]: Giá trọn gói
                  - text: 840.000 đ
                - button "Chi tiết" [ref=e949]:
                  - generic [ref=e950]: Chi tiết
                  - img [ref=e951]
      - generic [ref=e953]:
        - generic:
          - img
        - generic [ref=e954]:
          - heading "Đăng Ký Nhận Thông Tin Ưu Đãi" [level=2] [ref=e955]
          - paragraph [ref=e956]: Nhận những bí quyết chăm sóc sức khỏe từ thiên nhiên và các chương trình ưu đãi độc quyền dành riêng cho thành viên.
          - generic [ref=e957]:
            - textbox "Email của bạn" [ref=e958]
            - button "Đăng Ký" [ref=e959] [cursor=pointer]
          - paragraph [ref=e960]:
            - text: Chúng tôi cam kết bảo mật thông tin của bạn.
            - link "Chính sách bảo mật" [ref=e961] [cursor=pointer]:
              - /url: "#"
            - text: .
  - contentinfo [ref=e962]:
    - generic [ref=e965]:
      - generic [ref=e966]:
        - generic [ref=e967]:
          - generic [ref=e968]:
            - img [ref=e970]
            - generic [ref=e973]: Ngũ Sơn Resort
          - paragraph [ref=e974]: Nơi kết hợp tinh hoa của thiên nhiên núi rừng và các liệu pháp trị liệu cổ truyền, giúp khơi nguồn sức sống mới và nuôi dưỡng tâm hồn bạn.
          - generic [ref=e975]:
            - link "Facebook" [ref=e976] [cursor=pointer]:
              - /url: "#"
              - img [ref=e977]
            - link "Instagram" [ref=e979] [cursor=pointer]:
              - /url: "#"
              - img [ref=e980]
            - link "Youtube" [ref=e983] [cursor=pointer]:
              - /url: "#"
              - img [ref=e984]
        - generic [ref=e987]:
          - heading "Khám Phá" [level=4] [ref=e988]
          - list [ref=e989]:
            - listitem [ref=e990]:
              - link "Trang chủ" [ref=e991] [cursor=pointer]:
                - /url: /
            - listitem [ref=e992]:
              - link "Liệu Trình Chữa Lành" [ref=e993] [cursor=pointer]:
                - /url: /#services
            - listitem [ref=e994]:
              - link "Phòng nghỉ" [ref=e995] [cursor=pointer]:
                - /url: /phong-o
            - listitem [ref=e996]:
              - link "Đặt lịch" [ref=e997] [cursor=pointer]:
                - /url: /dat-lich
        - generic [ref=e998]:
          - heading "Liệu Trình Chữa Lành" [level=4] [ref=e999]
          - list [ref=e1000]:
            - listitem [ref=e1001]: Ẩm thực thực dưỡng organic
            - listitem [ref=e1002]: Massage & Spa thảo dược
            - listitem [ref=e1003]: Yoga thở & Thiền định phục hồi
            - listitem [ref=e1004]: Vật lý trị liệu cột sống
        - generic [ref=e1005]:
          - heading "Liên Hệ" [level=4] [ref=e1006]
          - list [ref=e1007]:
            - listitem [ref=e1008]:
              - img [ref=e1009]
              - generic [ref=e1012]: Thung Lũng Ngũ Sơn, Xã Hòa Ninh, Huyện Hòa Vang, Đà Nẵng
            - listitem [ref=e1013]:
              - img [ref=e1014]
              - generic [ref=e1016]: 1900 8888 (Hotline 24/7)
            - listitem [ref=e1017]:
              - img [ref=e1018]
              - generic [ref=e1021]: info@ngusonresort.com.vn
      - generic [ref=e1022]:
        - paragraph [ref=e1023]: © 2026 Ngũ Sơn Resort. Tất cả các quyền được bảo lưu.
        - generic [ref=e1024]:
          - link "Chính sách bảo mật" [ref=e1025] [cursor=pointer]:
            - /url: "#"
          - link "Điều khoản dịch vụ" [ref=e1026] [cursor=pointer]:
            - /url: "#"
```

# Test source

```ts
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
> 144 |     await expect(page.locator('header, nav')).toBeVisible();
      |                                               ^ Error: expect(locator).toBeVisible() failed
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
  179 | });
  180 | 
  181 | // ─── Yoga Page ───────────────────────────────────────────────────────────────
  182 | 
  183 | test.describe('🧘 SYS-PUBLIC: Trang Yoga', () => {
  184 | 
  185 |   test('TC-YOGA-01: Trang /yoga load thành công', async ({ page }) => {
  186 |     await page.goto('/yoga');
  187 |     await page.waitForLoadState('networkidle');
  188 | 
  189 |     await expect(page.locator('body')).not.toBeEmpty();
  190 |     await expect(page.locator('body')).toContainText(/yoga|thiền|lớp học|sức khỏe/i);
  191 |   });
  192 | 
  193 |   test('TC-YOGA-02: Header và footer tồn tại', async ({ page }) => {
  194 |     await page.goto('/yoga');
  195 |     await page.waitForLoadState('networkidle');
  196 | 
  197 |     await expect(page.locator('header, nav')).toBeVisible();
  198 |     await expect(page.locator('footer')).toBeVisible();
  199 |   });
  200 | 
  201 | });
  202 | 
  203 | // ─── Therapy Page ────────────────────────────────────────────────────────────
  204 | 
  205 | test.describe('🩺 SYS-PUBLIC: Trang Vật lý trị liệu', () => {
  206 | 
  207 |   test('TC-THERAPY-01: Trang /vat-ly-tri-lieu load thành công', async ({ page }) => {
  208 |     await page.goto('/vat-ly-tri-lieu');
  209 |     await page.waitForLoadState('networkidle');
  210 | 
  211 |     await expect(page.locator('body')).not.toBeEmpty();
  212 |     await expect(page.locator('body')).toContainText(/trị liệu|vật lý|therapy|phục hồi/i);
  213 |   });
  214 | 
  215 | });
  216 | 
  217 | // ─── Promotions Page ─────────────────────────────────────────────────────────
  218 | 
  219 | test.describe('🎁 SYS-PUBLIC: Trang Khuyến mãi', () => {
  220 | 
  221 |   test('TC-PROMO-01: Trang /khuyen-mai load thành công', async ({ page }) => {
  222 |     await page.goto('/khuyen-mai');
  223 |     await page.waitForLoadState('networkidle');
  224 | 
  225 |     await expect(page.locator('body')).not.toBeEmpty();
  226 |     await expect(page.locator('body')).toContainText(/khuyến mãi|ưu đãi|promotion|giảm giá/i);
  227 |   });
  228 | 
  229 | });
  230 | 
  231 | // ─── Navigation Cross-linking ─────────────────────────────────────────────────
  232 | 
  233 | test.describe('🔗 SYS-PUBLIC: Cross-page Navigation', () => {
  234 | 
  235 |   test('TC-NAV-01: Điều hướng từ Home sang Spa qua header', async ({ page }) => {
  236 |     await page.goto('/');
  237 |     await page.waitForLoadState('networkidle');
  238 | 
  239 |     const spaLink = page.locator('a[href="/spa"]').first();
  240 |     await spaLink.click();
  241 | 
  242 |     await expect(page).toHaveURL(/spa/);
  243 |     await page.waitForLoadState('networkidle');
  244 |     await expect(page.locator('body')).toContainText(/spa|trị liệu|massage/i);
```