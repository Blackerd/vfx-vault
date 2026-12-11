# VFX Vault — Kho Hiệu Ứng Game Siêu Nhẹ (Procedural Canvas 2D + WebGL GLSL)

Kho VFX cá nhân đa thể loại game với kiến trúc **Procedural-First (0 KB ảnh nặng)**, tách biệt hoàn toàn giữa **`@vfx-vault/core`** (thuần TypeScript/JS, 0 dependency) và **VFX Studio Web App** để duyệt, chỉnh thông số realtime, copy code hoặc xuất Spritesheet PNG cho mọi dự án game.

## Cấu trúc thư mục

```text
vfx-vault/
├── packages/
│   └── vfx-core/              # Core VFX siêu nhẹ (0 dependency, tree-shakeable)
│       └── src/
│           ├── canvas-engine.ts   # Canvas 2D Engine + Zero-GC Object Pool + Shake/Flash
│           ├── webgl-engine.ts    # Mini WebGL GLSL Runner (~4 KB, không cần Three.js)
│           ├── spritesheet.ts     # Bộ xuất PNG Spritesheet trong suốt + JSON Atlas
│           ├── codegen.ts         # Bộ sinh Standalone JS / Import / React / Three.js / JSON
│           ├── react.ts           # React Hook `useVFX()`
│           └── effects/           # 23 hiệu ứng chia 5 nhóm (combat, magic, rewards, feedback, environment, shaders)
└── apps/
    └── studio/                # Web Studio (React + Vite + Tailwind) để preview, chỉnh & xuất VFX
```

## Khởi chạy Studio

```bash
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:5178`.

## 4 cách mang VFX sang dự án game khác

1. **Copy Standalone 1 file (Nhanh nhất — 0 dependency):**
   Mở hiệu ứng trên Studio → chỉnh màu/tốc độ → chọn tab **Lấy Code → Standalone** → bấm **Copy Code** và thả thẳng vào dự án game (React, HTML, Zalo Mini App, Canvas...).
2. **Import Local Core (Dùng cho nhiều dự án cùng máy):**
   ```bash
   npm install file:../vfx-vault/packages/vfx-core
   ```
   ```ts
   import { createVFX, swordSlash, coinBurst } from '@vfx-vault/core';
   const vfx = createVFX(document.getElementById('game-container'));
   vfx.play(swordSlash, { x: 420, y: 300, params: { color: '#fb923c' } });
   ```
3. **Three.js / PixiJS / Phaser / Shared Canvas Game Loop:**
   - Gắn Overlay Canvas lên trên viewport game (30 giây), hoặc truyền `autoLoop: false, clearEachFrame: false` để vẽ chung vào `ctx` game loop.
   - Với hiệu ứng **WebGL GLSL** (`arcane-portal`, `energy-shield`, `plasma-shockwave`), mở tab **Lấy Code → Game Engine** để lấy thẳng `THREE.ShaderMaterial` và mã GLSL.
4. **Unity / Godot / Cocos Creator:**
   Mở tab **Xuất Sprite** → chọn kích thước frame (`128/256/512px`) và số frame (`8–24f`) → bấm **Render Spritesheet PNG** để tải PNG trong suốt + JSON Atlas.

## Mở rộng thêm hiệu ứng mới

Tạo hoặc thêm một `CanvasEffectDef` / `WebGLEffectDef` trong `packages/vfx-core/src/effects/` và đưa vào `ALL_EFFECTS` trong `packages/vfx-core/src/effects/index.ts`. Studio sẽ tự động hiển thị hiệu ứng, thanh chỉnh thông số, nút Copy Standalone và Xuất Spritesheet.
