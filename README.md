# Trốn thoát khỏi Nam Chen-Xi — V44 COMPLETE · 250×250

V44 cập nhật thông báo chia sẻ và Credits, tinh gọn menu, sửa va chạm hồ lớn và tìm đường của Nam. Khuôn viên 250×250 nối lõi trường, bốn khu khám phá và tám phòng thực hành. Three.js, font, tài nguyên và dữ liệu authoring nằm trong ZIP. Bản web chạy trực tiếp qua HTTP.

## NOTE: Chính chủ của program này là của SteveeProjects. Mình chỉ thêm một chút tweaks cho PC để người chơi có thể dễ dàng sử dụng hơn thay vì dùng các nút arrows truyền thống

## Chạy thử

Giải nén **toàn bộ ZIP**, mở terminal trong thư mục chứa `index.html`:

```sh
python -m http.server 8080
```

Mở `http://localhost:8080/`. Không mở bằng `file://`. Khi tải xong: đọc “LƯU Ý KHI CHIA SẺ”, chọn điện thoại / PC / tự nhận diện rồi vào menu. Chọn điều khiển được lưu; có thể đổi tại menu chính hoặc Pause → **Đổi thiết bị / Điều khiển**.

- PC: WASD di chuyển, chuột để nhìn, E tương tác, F thiết bị gần nhất, Shift chạy, J nhật ký, ESC tạm dừng. Giữ cách dùng chuột của bản gốc (nhấn/kéo vùng nhìn nếu chưa khóa con trỏ).
- Điện thoại: joystick trái, vuốt vùng phải để nhìn, chạy, tương tác, túi đồ và các hành động theo ngữ cảnh. Vùng bấm tối thiểu 44 CSS px. Đang dọc thì game dừng; xoay ngang để tiếp tục. Fullscreen/khóa hướng là tùy chọn, từ chối quyền vẫn chơi được khi máy ngang.
- Máy yếu: mở `?safe=1` hoặc Settings → Low. Có tùy chọn thu gọn HUD trong Pause.
- Nếu gặp màn hình lỗi WebGL, nút **Chế độ An toàn** thử WebGL 1 và cấu hình nhẹ. Dùng Chrome hoặc Safari cập nhật. Game cần ít nhất một ngữ cảnh WebGL hoạt động.

## Public GitHub Pages

1. Tạo repository trên GitHub. Upload **nội dung bên trong ZIP** vào thư mục gốc của nhánh `main`, sao cho `index.html` ở ngay gốc repo. Giữ nguyên chữ hoa/thường, `vendor/`, `assets/`, `SharedAssets/`, `EngineProjects/`, `models/`, `source/`, mọi JS/CSS và `.nojekyll`.
2. Vào **Settings → Pages → Build and deployment**. Chọn **Deploy from a branch → main → / (root) → Save**.
3. Chờ deployment hoàn tất, mở URL Pages do GitHub cấp, thường là `https://TEN-TAI-KHOAN.github.io/TEN-REPO/`.
4. Kiểm tra trên Chrome điện thoại và PC. Bản web đã được kiểm thử ở đường dẫn con `/game/`, không dùng đường dẫn asset tuyệt đối bắt đầu bằng `/`.

Nếu GitHub web UI không cho tải nhiều file cùng lúc, dùng Git/GitHub Desktop để commit toàn bộ thư mục đã giải nén. Không upload riêng file ZIP rồi mong Pages tự giải nén. Không cần thiết lập server Node, API hoặc bí mật triển khai.

Save nằm trong localStorage của trình duyệt theo origin. Khi thay bản web tại cùng GitHub Pages URL, tiếp tục bằng **Chơi tiếp**. V42 dùng `campusLayout` để chuyển checkpoint trong tòa V40 hoặc trong nhà thể chất V41 sang vị trí hiện tại. Tiến trình và kho đồ dùng các ID cũ.

V44 có Chơi mới và Chơi tiếp. Cảnh phiên tòa xuất hiện khi đi tới kết thúc tương ứng trong cốt truyện. Nếu checkpoint cũ nằm dưới hồ lớn, nhân vật được đưa lên bờ khi tải.

## Đường đi trong trường

Khuôn viên 250×250 có tường bao bốn cạnh. Bốn tòa rộng 12×14 m của tuyến phụ nằm trong dãy trường hiện hữu.

Từ sân Nam theo lối lát vòng qua trạm gác ra vành đai trường. Lối Bắc ở bờ Tây hồ nối trở lại quảng trường và nhà thể chất. Hai cổng tắt Đông/Tây dùng điều kiện hồ sơ hoặc thẻ nhân viên. Biển trong sân cung cấp chỉ dẫn theo nhiệm vụ và vị trí manh mối.

| Khu | Tâm x, z | Nội thất / gameplay |
| --- | --- | --- |
| Thư viện cũ | -22, -50 | Qua cổng phụ Tây Nam. Có kệ, bàn đọc và phòng thủ thư. |
| Phòng thí nghiệm mới | -42, -44 | Theo đường lát từ sân tòa phụ Tây. Cầu chì ở bàn cạnh tủ hóa chất. |
| Nhà thể chất / sân sau | -40.6, 75.5 | Từ quảng trường Bắc qua đường lát sát phòng nhiếp ảnh. Nhật ký ở khán đài. |
| Hành chính | 11, -46 | Qua cổng phụ Đông Nam. Lịch bảo trì ở bàn đối diện phòng camera. |

Xem tên bốn khu trên bản đồ toàn phần ở tầng 1. Mỗi tòa có lối nối ra sân ở hai đầu. Giải xong hồ sơ sẽ mở cửa sau cho cả người chơi và AI. Giao đủ bốn hồ sơ tại bàn Cổng Nam (-22, -71) để nhận hai pin và một ghi âm.

Puzzle lưu cả thao tác dở, manh mối đã đọc, vật phẩm nhiệm vụ, trạng thái cửa/nguồn và cờ thưởng. Pin/dụng cụ/thẻ/ghi âm tích hợp túi cũ; chìa/cầu chì/hồ sơ riêng hiển thị trong tuyến V40. Camera cho xem ảnh chụp thật của scene tại cửa mỗi khu, cập nhật bằng nút; gameplay tạm dừng khi xem.

An, Đăng, Thịnh được thêm chi tiết ba lô, đường viền, phụ kiện, đường tóc và sửa mái tóc che mắt. Giữ rig, animation và nhận dạng low-poly. Chi tiết phụ ẩn khi Low hoặc ở xa. Ngoại hình và asset Nam không đổi.

## Mã nguồn, kiểm thử và toàn vẹn

- `v40_runtime.js`: chọn điều khiển, thông báo chia sẻ, viewport, DPR, HUD, điều kiện mô phỏng và dừng âm thanh.
- `v40_world.js`: công trình, collider, điều hòa nav cũ/mới, puzzle và save.
- `v41_campus.js`: tường bao, chiếu nghỉ, va chạm khi đi bộ, hồi vị trí an toàn và chuyển vị trí save V40.
- `v42_campus.js` đối chiếu mặt/tường của model gốc, tìm mặt đỡ vật phẩm và tái tạo mạng đường đi theo độ cao, cửa và chướng ngại vật.
- `v43_campus.js` quản lý đường nội bộ, đồ trang trí, liên kết item với chunk, tra cứu vùng 50 m và dò vật cản cho Nam.
- `v43_boot.js` chuẩn bị WebGL 1/2, chế độ nhẹ và các API tương thích cần cho Safari cũ hơn.
- `source/Campus_V43.blend` chứa các mesh đường đi và bộ trang trí V43, chia theo vùng. `source/build_v43_blender.py` dựng lại file từ dữ liệu mesh của bài kiểm tra V43 khi đặt biến `CAMPUS_MESH_DUMP`.
- `v40_models.js`: nâng chi tiết ba nhân vật bằng các bone gốc.
- `source/` và `source/history/`: giữ script/tài liệu V39 cùng các công cụ V40. Project Unity/Godot đi kèm vẫn là file authoring gốc; nâng cấp này áp dụng cho bản web.
- `ASSET_MANIFEST.json`: SHA-256 và số byte của mọi file, trừ chính manifest. Chạy `node verify_package.cjs` để đối chiếu.
- `source/package_v40.py`: tạo lại manifest và ZIP COMPLETE bằng Python 3; mặc định ghi vào `dist/`.
- `QA_REPORT.md`: phạm vi kiểm thử, bằng chứng và giới hạn.

Với HTTP server đang chạy và Playwright đã cài, chạy `GAME_URL=http://127.0.0.1:8080/ node source/check_v42_campus.cjs`. Bài test đi cả bốn đường nối, lên/xuống năm cầu thang, kiểm tra tường bao và cho Nam tuần tra khi người chơi ẩn. `source/check_v41_campus.cjs` kiểm tra luồng nhặt cầu chì, thoát, chơi lại và đọc save. Có thể đặt `PLAYWRIGHT_MODULE` và `CHROMIUM_PATH` để trỏ đến bộ công cụ đã cài.

`source/check_v43_campus.cjs` kiểm tra tuyến Bắc–Nam, tám phòng thực hành, cổng khóa, culling bằng chứng, hủy yêu cầu chunk cũ, tránh tường và khởi động WebGL với các cấu hình PC và điện thoại.

`source/check_v44.cjs` kiểm tra thông báo mới, menu, Credits ẩn danh, va chạm hai bờ, cầu gỗ, khôi phục vị trí và đường điều tra của Nam.
