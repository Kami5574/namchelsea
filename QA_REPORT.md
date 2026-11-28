# V44 COMPLETE — Báo cáo QA

## Bản V44

- Gỡ chế độ chọn chương và các nút xem trước phiên tòa hoặc xem lại cutscene. Các đoạn diễn hoạt của kết thúc vẫn mở theo tiến trình.
- Cập nhật thông báo tải game, ghi hỗ trợ viết code của Gemini và ChatGPT cùng chi phí AI do nhóm ước tính. Thông báo dùng tùy chọn riêng của V44 và có vùng cuộn độc lập với nút xác nhận. Chuyển tên nhóm trong Credits, After Credits, báo cáo cũ và metadata model liên quan sang cách ghi ẩn danh hoặc tên kỹ thuật. Dữ liệu hình học và chất liệu nhúng của ba file GLB được đối chiếu giữ nguyên từng byte.
- Rà bờ hồ lớn và bổ sung lan can theo đúng kích thước collider. Cầu gỗ và đường Bắc vẫn đi được. V43 có 37 điểm dẫn đường hoạt động trong vùng nước, V44 còn 0. Checkpoint cũ nằm trong vùng nước được chỉnh tọa độ khi nạp.
- Nam xét đồng thời nhiều điểm vào và ra của mạng đường đi khi tìm tuyến. Bỏ bớt mốc giữa cùng hành lang nếu hành lang đủ rộng, kiểm tra lại cạnh khi cửa đổi trạng thái và loại nhánh tìm kiếm đang bị khóa. Bài chạy điều tra 20 giây qua cầu đạt bờ bên kia với 0 khung mô phỏng ở dưới hồ.
- Kiểm tra popup trên viewport 640×360, game mới, bốn ending, phát/tạm dừng âm thanh, hai bờ và cầu, năm cầu thang, biên khuôn viên, đường Bắc và tám phòng thực hành. Báo cáo dùng Chromium qua HTTP. Kết quả trên Android/Safari vật lý và mọi nhánh chơi thực tế chưa được đo.

## Báo cáo lưu từ V43

## Thay đổi và kiểm tra V43

- Đường nội bộ chạy vòng trong tường 250×250. Nhánh Nam vòng qua chốt gác. Nhánh Bắc mở đúng đoạn tường ở bờ Tây hồ. Tám phòng thực hành có đường vào riêng, kết nối với lõi trường. Khu dân cư chỉ là cảnh nền ngoài tường. Radar tầng 1 và nhật ký thể hiện tuyến mới.
- Đặt 41 cụm nội thất ngoài trời, gồm ghế, thùng rác, biển thông tin, bồn hoa, giá xe đạp và thùng dụng cụ. Mỗi vị trí kiểm tra bốn góc mặt đỡ và khoảng trống đến cửa, lối đi, vật phẩm và collider lân cận. Blender 4.3.2 xuất 108 mesh chia 21 collection từ hình học chạy trong game.
- Dời nhẹ vật phẩm đến vị trí được đỡ trọn trên cùng mặt bàn/kệ khi còn khoảng trống. Bằng chứng gốc ẩn cùng chunk chứa mặt đỡ. Kiểm tra 43 pickup/bằng chứng cũ còn mặt đỡ và điện thoại hiện/ẩn đúng khi load/unload lớp.
- Nam dò bán kính và hướng đi trước bước di chuyển, ưu tiên hẳn một bên khi né, bỏ tuyến bị chặn và tìm đường lại. Tầm nhìn lấy tọa độ đã thấy ở lần quét gần nhất. Cổng tắt khóa dùng chung collider cho bước chân và tầm nhìn. Bài test tránh đoạn tường ghi nhận AI lệch ngang 0,87 m rồi tới đúng phía bên kia.
- Tra cứu chunk theo ô 50×50 m. Cảnh trang trí chia 21 chunk gộp vật liệu. Kiểm tra tiền tải theo biên hộp, hủy yêu cầu cũ trước khi chuyển chunk, giới hạn số thao tác và giữ collider khi ẩn mesh.
- Khởi tạo đồ họa ưu tiên WebGL 2, thử WebGL 1 khi cần. Cấu hình nhẹ ưu tiên WebGL 1. Kiểm tra khởi động desktop, cấu hình iPhone có WebGL 2 và visualViewport bị chặn, iPad báo user agent desktop với lưu trữ bị từ chối và màn hình lỗi khi cả hai ngữ cảnh WebGL không khả dụng.

Bài hồi quy qua HTTP kiểm tra đường đến tám phòng, joystick qua lối Bắc, cổng tắt mở/đóng, năm cầu thang, bốn cạnh và một góc map, tuần tra 40 giây, puzzle, pause, save/load và ending. Các ca iOS chạy bằng Chromium mô phỏng cấu hình thiết bị. Chưa có kết quả Safari/iOS hoặc Android trên máy thật, FPS trên phần cứng thật hay chơi hết mọi nhánh.

## Báo cáo lưu từ V42

## Sửa trên V41

- Ba đoạn tường sân trước và ba đoạn tường vườn sau của model V20 từng chạy liền qua các ô đã khoét trong collider. V42 dựng lại các đoạn này theo đúng hộp va chạm của bản đồ, chừa các lối nội bộ. Dãy nhà nền V20 ở z=-35 cản lối vào thư viện và hành chính sau khi mở rộng khuôn viên. Toàn bộ dãy nền được dời ra phía ngoài tường Nam.
- Bổ sung 142 hộp va chạm khớp các khối kín đã xác minh trong mesh gốc. Các hộp mới của bốn tòa dùng trực tiếp thông số tường, sàn, mái, cửa và nội thất. Tường bao 250×250 dùng chung kích thước cho mesh và collider.
- Bốn đường lát nối cổng phụ Tây Nam, sân tòa phụ Tây, quảng trường Bắc và cổng phụ Đông Nam với bốn khu phụ. Nhà thể chất dịch sang (-40.6, 75.5) để khớp đường nối, chừa chỗ cho đèn và khán đài sân cũ. Bổ sung bàn đọc, thiết bị lab, dụng cụ sân sau và xe y tế. Radar và HUD dùng tên khu hiện tại.
- Tia dò tìm mặt sàn, bàn, kệ hoặc bậc đỡ cho 43 vật phẩm cũ. Bốn vật phẩm nhiệm vụ khu mới lấy cao độ từ chính bàn hoặc khán đài, có tính đến đáy model. Bảng cầu dao và công tắc hành lang được gắn vào bề mặt. Gộp hiển thị hướng dẫn tương tác tại cùng một điểm.
- Đồ thị dẫn đường được kiểm tra lại theo bán kính nhân vật, cao độ sàn và các hộp va chạm. AI giữ waypoint cho tới khi đi tới, bỏ qua cạnh bị chặn trong thời gian ngắn và tìm lại đường. NPC Nam tuần tra khi người chơi ẩn, thấy hoặc nghe theo điều kiện cũ. Save V40/V41 giữ các ID vật phẩm và puzzle.

## Xác minh V42

- Chromium/WebGL chạy từ HTTP, gồm mô phỏng Android 740×390. Dùng hàm cập nhật joystick thật để đi hết bốn tuyến vào cửa, thử tường bên, lên/xuống năm cầu thang, đi ép bốn cạnh và góc khuôn viên. Hai cửa phụ được thử di chuyển xuyên theo lối mở, còn tường kế bên giữ người chơi trong biên đúng.
- Kiểm tra các node và cạnh dẫn đường theo cao độ. Nam đi vòng góc bị kẹt trước đó, từ sảnh phía Đông sang cầu thang Tây và lên tầng 2 trong ca tuần tra 40 giây với An ẩn.
- Kiểm tra splash, chọn chế độ PC/điện thoại, Android ngang/dọc, pause, bốn puzzle, phần thưởng một lần, save/load, credits, cutscene và kết thúc. Lượt tích hợp ghi nhận 0 lỗi JavaScript, 0 lỗi tải asset HTTP và 0 request runtime ra ngoài.
- Dựng ảnh WebGL ở cả bốn khu, hai lối nội bộ và bảng cầu dao. Kiểm tra bố trí HUD theo viewport, cập nhật khoảng dành cho tên khu dài.
- Đã phân tích cú pháp mã JavaScript chạy ở trang chủ. Manifest SHA-256 và CRC ZIP dùng để đối chiếu gói gốc và tệp đã nén. Kiểm tra hồi quy địa hình có trong `source/check_v42_campus.cjs`.

Thiết bị kiểm tra là Chromium trên Cloud với WebGL SwiftShader. Chưa có kết quả trên điện thoại Android vật lý, chơi trọn mọi nhánh hoặc thử tay mọi góc của trường.

## Báo cáo lưu từ V41

## Vá bố cục và va chạm

- Khuôn viên có lớp nền liên tục và tường bao bốn cạnh. Bờ hồ và cao độ mặt nước được giữ. Kiểm tra đầu khung hình đưa player về điểm an toàn nếu tọa độ nằm ngoài biên, dưới map hoặc trong vật cản.
- Bộ xử lý đi bộ kiểm tra từng bước ngắn ở độ cao phù hợp, giữ nhân vật ở phía đang đứng khi va tường và thử trượt theo trục còn trống. Camera co ngay khi có vật cản và giãn từ từ khi lối nhìn thông.
- Hai tam giác cùng mặt của model gốc dùng cùng điểm phân chunk. Giữ các phần kết cấu sát người chơi và nguyên mặt đứng của tòa chính khi ở gần.
- Cầu thang hai cánh dùng bề rộng bậc thật. Đã thêm chiếu nghỉ, lan can có collider và giữ nhà kính vườn sinh học có lối vào.
- Thư viện, phòng thí nghiệm, nhà thể chất và hành chính nằm trong sân trường. Radar toàn phần tầng 1 hiện nhãn của cả bốn khu. Lưới đường đi có lối tới từng cửa trước, và điểm lên đường đi gần tòa phải tiếp cận được từ phía AI đang đứng.
- Căn lại các model bằng chứng và pickup trên bàn, khán đài, sàn hoặc cầu gỗ. Thêm hình điện thoại, thẻ, USB và ổ cứng tại bằng chứng tương ứng. Cầu chì biến mất khi được nhặt. Các mesh pickup giữ chủ sở hữu chunk theo vị trí đã thiết kế.
- Nút Chơi lại và Về Menu từ Pause đưa hộp xác nhận về đầu khung cuộn trên mobile. Save cũ ở trong một tòa V40 được chuyển sang tọa độ mới và giữ tiến trình.

## Kiểm thử V41 qua HTTP

- Chromium mô phỏng Android 740×390. Chạy qua bốn cạnh và một góc map, thử hồi vị trí khi đưa nhân vật ra ngoài biên, đi lên/xuống năm cầu thang. Vào cửa trước của bốn tòa và thử đi qua tường bên, cửa sau đang khóa. Thử chạm nhặt cầu chì, Về Menu, Chơi tiếp và Chơi lại qua giao diện thật.
- Chromium desktop. Kiểm tra 35 model bằng chứng/pickup có mesh tại tọa độ khai báo và có điểm đứng tương tác hợp lệ. Chụp WebGL tòa mới, lớp 11A2, chiếu nghỉ cánh Tây và biên trường. Kiểm tra phím E tại tám điểm V40 và di chuyển capsule AI tới bốn tòa.
- `source/check_v41_campus.cjs` tái kiểm thử các lỗi va chạm, touch và save. Chưa kiểm thử chơi trọn tất cả nhánh hoặc mọi collider trên Android vật lý.

## Báo cáo lưu từ V40

Kiểm thử ngày 27/11/2026 trên Chromium 156.0.8078.79, Linux, WebGL SwiftShader, HTTP thật tại root và đường dẫn con `/game/`. Mô phỏng Android Chrome bằng user agent, touch, DPR 2.5 và viewport. Đây không phải kiểm định GPU/FPS/RAM trên điện thoại Android vật lý.

## Lỗi phát hiện và sửa

- **Ranh giới map không khớp:** mã va chạm V39 vẫn kẹp người chơi/AI trong khu 180×180 dù bản đồ và streaming đã mở rộng 250×250. Giới hạn giờ là ±124.6m, có khoảng an toàn so với biên ±125m.
- **Camera quá sát lúc bắt đầu:** khoảng lùi 2.08m được đổi thành 3.35m, xóa độ co camera cũ khi vào game/tải checkpoint, cập nhật góc nhìn ngay trước khung hình đầu. Vẫn giữ ray chống xuyên tường/trần và co camera khi có vật cản.
- **Resize:** cập nhật aspect, FOV gameplay, kích thước CSS/drawing buffer và DPR có giới hạn; theo dõi visualViewport, resize, orientation và thay đổi DPR. Canvas phủ đúng viewport, không dùng crop.
- **Thiết bị:** thêm chọn điện thoại/PC/tự nhận diện trước menu; ghi localStorage, đồng bộ Settings, thêm đổi điều khiển tại menu chính/Pause. PC ẩn cảm ứng, kể cả PC được chọn thủ công trên Android.
- **Fullscreen:** bỏ tự gọi fullscreen khi vào game/chạm màn hình. Chỉ gọi khi người chơi chọn nút; bắt lỗi khi browser từ chối.
- **Tạm dừng không đồng nhất:** một điều kiện trung tâm chặn player/AI/NPC/quest/timer/sự kiện/item/time-of-day khi Pause, Settings, puzzle, journal, menu công cụ, chọn điều khiển, orientation overlay hoặc cutscene. Reset input khi bị chặn. Dừng AudioContext và HTMLAudio đang phát; phục hồi khi tiếp tục. Cutscene có đồng hồ hoạt ảnh riêng; logic gameplay vẫn dừng.
- **Nav cũ xung đột tòa mới:** node 477 của tuyến đường tắt nằm trong tường thư viện. Vô hiệu node/cạnh cũ bị công trình mới chắn, giữ chỉ số node cũ, bổ sung đường vòng và kiểm tra khoảng trống theo capsule.
- **Cửa sau:** collider, che tầm nhìn và cạnh nav cùng thay đổi theo trạng thái puzzle, kể cả sau load. Khôi phục vị trí save cũ nếu nằm trong vật cản mới.
- **Capture:** nội suy vị trí/quaternion theo thời gian, dọn cửa tủ/hình học/material khi hoàn tất hoặc gián đoạn do load/về menu. Không dựng lại nhân vật mỗi lần bắt.
- **Giao diện:** sửa grid menu bị bó vào khung 390px, vùng nội dung cuộn độc lập với footer, chữ puzzle/safe-area, kích thước nút tối thiểu; bỏ thu nhỏ cụm cảm ứng xuống dưới 44px sau xoay. Thêm HUD vùng/điện/pin/cảnh báo/hồ sơ phụ và tùy chọn thu gọn.
- **Credits và thông báo:** đã cập nhật Credits, After Credits và tùy chọn hiện thông báo chia sẻ của bản V40.
- **Model và biển tên:** mái tóc dạng cầu từng che mắt An/Đăng/Thịnh; sửa mép tóc, bổ sung phụ kiện dưới rig cũ. Biển tên mới dùng texture đúng tỷ lệ nên không ép dẹp chữ. Không sửa ngoại hình/asset Nam.

## Kết quả thực thi

| Nhóm | Kết quả |
| --- | --- |
| Khởi động | Qua splash → popup → chọn thiết bị → menu → gameplay; không có page error, HTTP 4xx/5xx hoặc request runtime ra ngoài server trong lượt tích hợp. |
| Điều khiển | Lựa chọn PC/điện thoại, override PC trên Android, lưu qua reload, checkbox thông báo qua reload: PASS. |
| Camera/map | Đo khoảng lùi khởi đầu 3.35m; FOV gameplay 66° ở ngang; di chuyển tại (120,120) giữ nguyên, không bị kẹp về map cũ: PASS. |
| Freeze | So sánh trước/sau 40 khung mô phỏng khi Pause, puzzle, đổi điều khiển, menu công cụ và Android dọc. Time-of-day, playtime, vị trí player/AI, AI timer, V39, đèn pin, blackout và safe-zone không đổi: PASS. |
| Android viewport | 390×740 dọc; 740×390, 800×450, 640×360, 740×360 ngang. Canvas đúng kích thước, aspect đúng, DPR theo preset, nút hiện có ≥44px, không tràn ngang trang: PASS. |
| Fullscreen | Browser bị ép từ chối fullscreen và orientation lock: overlay vẫn giữ gameplay dừng; xoay ngang tiếp tục. Không có lời gọi fullscreen tự động khi vào game: PASS. |
| Puzzle V40 | Hoàn thành mã sách + thứ tự hồ sơ, cầu chì + ba nhánh điện, mã kho thể chất, tuyến camera + còi + cầu chì. Trạng thái, phần thưởng, điện và cửa được ghi save: PASS. |
| Save | Round-trip V40, thao tác puzzle dở, reward một lần, giao hồ sơ một lần, nạp save V39 không có V40 vẫn giữ kho đồ/nhiệm vụ cũ: PASS. |
| Tương tác thật | Đặt người chơi tại vị trí tiếp cận hợp lệ, dùng phím E qua input router mở đúng cả 4 trạm và 4 điểm manh mối/vật phẩm: PASS. |
| Di chuyển/nav | 129 chunk, 772 bản ghi node. A* từ cổng vành đai đến cả 4 tòa; sample cạnh nav mới với collider; mô phỏng capsule đi vòng tường vào từng tòa, mỗi tuyến 167 bước, không bước bị kẹt: PASS. |
| Streaming | Preload khi tiến gần; load/unload/rebuild cả 4 chunk mới, số child khôi phục đúng, không để geometry của chunk mới tồn tại sau unload: PASS. |
| AI | Tiếng động đặt đúng vị trí điều tra; không chuyển điều tra chỉ vì hết cooldown; phân biệt trốn bị nhìn thấy và không bị thấy. Cảnh báo puzzle không đổi AI trong modal, chỉ phát bằng chứng âm thanh khi đóng: PASS. |
| Capture/ending | Capture giữ nguyên khi pause, hoàn tất chuyển ending. Smoke test BAD/GOOD/TRUE/SECRET, gồm courtroom của TRUE, camera tọa độ hữu hạn; after-credits hoàn tất và không mở cho BAD: PASS. |
| Màn hình cũ | Credits, After Credits và Pause → Settings ở ngang thấp đã được kiểm tra trên bản V40. |
| Model | An/Đăng/Thịnh có cờ nâng chi tiết và rig cũ; Nam không có cờ nâng. Xem render cả ba: PASS. |
| Render thật | Chụp WebGL bốn tòa, nội thất thư viện, ba nhân vật và ảnh camera thật. Lượt xem Low: khoảng 129–174 draw call, 17,426–18,720 triangle ở những vị trí đã lấy mẫu. Không suy ra FPS điện thoại từ các số này. |
| Âm thanh | FFmpeg giải mã đủ 9 file; Chromium decode được 5 cue gốc; AudioContext suspend/resume theo Pause: PASS. |
| Toàn vẹn | Đối chiếu ZIP V39: không thiếu file/thư mục. Giữ byte-for-byte mọi asset và authoring file; 39 payload media nhúng không đổi. File web/tài liệu được cập nhật có chủ đích; bản tài liệu/manifest V39 giữ tại source/history/. |
| Binary/reference | 90 GLB hợp lệ về header/chunk/URI; 105 PNG/JPEG + 6 GIF đọc được; 282 liên kết OBJ→MTL/MTL→texture tồn tại. Asset local đều được đọc qua HTTP và so sánh hash. |
| Gói cuối | Syntax inline/external JS, manifest SHA-256, `verify_package.cjs`, ZIP CRC và đối chiếu đầy đủ bản gốc: PASS theo kiểm tra đóng gói. |

Bằng chứng máy đọc được và ảnh trong `source/qa_v40/`. `source/check_v40.cjs` tự mở HTTP server. Kiểm thử mô phỏng logic tắt render trong giai đoạn assertion để tránh tốc độ GPU phần mềm làm sai nhịp kiểm tra; render WebGL thật được kiểm riêng, không báo FPS giả lập là hiệu năng thiết bị.

## Nội dung mới và phạm vi

Bốn tòa 12×14m tại x=±108, z=-63/37 được dựng bằng primitive có nội thất khác nhau, biển, ánh sáng, collider và tương tác. Cửa sau nối hai sân, các hành lang phụ nối vào graph hiện tại. Bốn hồ sơ là tuyến phụ, không chặn main quest. Save giữ cờ solved và cờ reward; cầu chì/chìa/thẻ/hồ sơ có trạng thái riêng, pin/dụng cụ/ghi âm dùng hệ item cũ.

Camera hành chính chụp ảnh scene tại thời điểm bấm, không phải video trực tiếp. Các phòng vẫn dùng phong cách low-poly; không phải thay toàn bộ model bằng nhân vật/kiến trúc AAA. Nâng cấp nằm ở bản web; Unity/Godot đi kèm được bảo toàn, chưa port cơ chế V40 sang engine đó.

## Giới hạn còn lại

- Chưa benchmark hoặc chơi trên điện thoại Android vật lý, chưa thử mọi phiên bản Chrome/WebGL/driver. Cần test máy thật để kết luận FPS, nhiệt và bộ nhớ.
- Chưa chơi thủ công từ đầu đến cuối tất cả nhánh nhiệm vụ/ending cũ hoặc đi qua từng mặt của toàn bộ collider. Smoke test ending không thay thế một lượt chơi hoàn chỉnh.
- Các chunk khu cũ giữ cơ chế tạo mesh rồi ẩn/hiện để bảo toàn source đang hoạt động; chunk vành đai V38 và bốn tòa V40 mới dựng/gỡ geometry theo nhu cầu. Vì vậy bộ nhớ khởi tạo khu cũ vẫn là giới hạn, không thể coi toàn bộ map là streaming từ đĩa.
- Bốn file âm thanh gốc có đuôi `.wav` nhưng payload MP3; chúng đã decode thành công trong Chromium và FFmpeg. Bản PCM sẵn có cũng được giữ. Không đổi tên/chuyển mã ghi đè asset gốc.
- Bản phát hành giữ save theo key/origin cũ. Đổi domain hoặc trình duyệt không tự chuyển save; localStorage bị xóa bởi người dùng sẽ mất dữ liệu trên origin đó.
