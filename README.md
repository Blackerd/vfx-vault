# VFX & Juice Vault v2.2 — Kho Tài Nguyên Game Feel Siêu Nhẹ (70 Procedural Assets)

Kho tài nguyên Game cá nhân theo triết lý **Procedural-First (0 KB ảnh nặng, 0 KB file MP3)** — chỉnh màu, tốc độ, cao độ, độ nảy ngay trên Studio để biến tấu thành tài nguyên mới và **copy 1 file JS / import `@vfx-vault/core` / xuất PNG Spritesheet / xuất `.wav`** cho mọi dự án game.

## Có gì trong kho (70 tài nguyên — 0 dependency)?

1. **30 Game VFX** (`packages/vfx-core/src/effects/`):
   - **Puzzle 2D (7):** Quét nổ hàng/cột/chữ thập, Bom cầu vồng phóng tia, Phá khối băng/thùng gỗ, Tên lửa đôi Booster, Hào quang hợp nhất 2048/Merge, Viền sao gợi ý ô (Loop), Nổ sao đánh giá 1–3 sao.
   - **20 Canvas 2D Procedural khác** (Zero-GC Object Pool 3.000 hạt + Offscreen Glow Cache): Chiến đấu, Phép thuật, Phần thưởng/Gacha, Tương tác/EdTech, Môi trường.
   - **3 WebGL GLSL Shaders**: *Arcane Vortex Portal*, *Hex Energy Shield*, *Chromatic Plasma Shockwave*.
   - Hỗ trợ **bật âm thanh SFX ghép cặp tự động** khi test trên sân khấu + **Xuất PNG Spritesheet & JSON Atlas** cho Unity/Godot/Cocos/Phaser.

2. **20 Procedural SFX Synthesizer** (`packages/vfx-core/src/sfx/`):
   - Tổng hợp âm thanh tức thời 0ms bằng **Web Audio API** (Oscillator + Filtered Noise + Musical Arpeggio), hỗ trợ **leo cao độ theo combo (`comboStep`)** cho Coin/Puzzle/Click.
   - Hiển thị **Waveform thật** trên Studio, copy 1 file JS tự chạy hoặc **Xuất file `.wav` (16-bit PCM 44.1kHz)** cho Unity/Godot/Mobile.

3. **20 Motion, 2D Puzzle, UI HUD & Screen Juice** (`packages/vfx-core/src/juice/`):
   - **Puzzle 2D (8):** Đổi ô Match-3 vòng cung & bật lại khi sai, Rơi trọng lực & nảy đáp đất Cascade, Hợp nhất 2048/Merge, Gợi ý Idle rung lắc, Nhấc khối & hít vào lưới (Drag & Snap), Lắc ngang từ chối nước đi sai, Sóng Domino lan tỏa toàn bảng 5×5, Biểu ngữ Combo bùng nổ.
   - **Chuyển động & Lực (5):** Squash & Stretch đàn hồi, Idle Breathing & Float, Hit-Stop + White Flash + Knockback, Thẻ bài 3D Tilt & Holo Foil, Rương Lắc Lấy Đà & Bật Mở.
   - **UI & HUD Game (4):** Thanh máu 2 lớp trượt đuổi (AAA Delayed HP Bar), Bộ đếm Xu/Điểm cuộn bật nảy (Rolling Counter), Hội thoại Typewriter + Từ khóa uốn sóng, Chuyển cảnh Procedural (Iris / Diagonal / Shutters / Diamond).
   - **Hậu kỳ màn hình (3):** Viền đập nhịp Low-HP Vignette, Vệt tốc độ Anime Speed Lines, RGB Chromatic Glitch.

## Khởi chạy Studio

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5178`.

## Cách tích hợp sang dự án game khác

- **Nhanh nhất (Copy 1 file Standalone — 0 dependency):** Chọn VFX / SFX / Motion trên Studio → chỉnh thông số → tab **Lấy Code → Standalone** → bấm **Copy Code**.
- **Import Local Core (dùng nhiều hiệu ứng, tree-shakeable):**
  ```bash
  npm install file:../vfx-vault/packages/vfx-core
  ```
  ```ts
  import { createVFX, createSFX, swordSlash, swordWhooshSfx, triggerHitFeedback } from '@vfx-vault/core';
  ```
- **Unity / Godot / Cocos Creator:** Dùng nút **Xuất Spritesheet PNG + JSON Atlas** (tab VFX) và **Tải `.wav` 16-bit PCM** (tab SFX Synth).
