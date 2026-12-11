import { Code2, Cpu, Film, FolderPlus, Layers, X } from 'lucide-react';

interface GuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function GuideModal({ open, onClose }: GuideModalProps) {
  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[88vh] bg-studio-panel border border-studio-border rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-studio-border flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-white">
              Hướng dẫn dùng kho VFX & Juice Vault v2.0 (55 Tài nguyên Game)
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              23 VFX (Canvas 2D + WebGL) • 20 SFX Synth (Web Audio + WAV) • 12 Motion/UI/Screen Juice — 0 Dependency
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-studio-card transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5 text-xs text-zinc-300 leading-relaxed">
          {/* Method 1 */}
          <section className="p-4 rounded-xl bg-[#0c0d14] border border-studio-border space-y-2">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
              <Code2 className="w-4 h-4" />
              <span>Cách 1 (Nhanh nhất — 10 giây): Copy 1 file Standalone (0 Dependency)</span>
            </div>
            <p className="text-zinc-400">
              Chọn hiệu ứng & chỉnh màu trên Studio → Mở tab <strong className="text-zinc-200">Lấy Code → Standalone</strong> → bấm <strong className="text-zinc-200">Copy Code</strong> và lưu thành 1 file trong dự án game bất kỳ (React, Vue, HTML thuần, Zalo Mini App):
            </p>
            <pre className="p-3 rounded-lg bg-[#07080d] border border-studio-border font-mono text-[11px] text-emerald-300 overflow-x-auto">{`import { playSwordSlash } from './vfx/sword-slash.vfx.js';

// Bắn hiệu ứng ngay tại tọa độ (x, y) trên bất kỳ container nào!
playSwordSlash(document.getElementById('game-board'), 420, 260, {
  color: '#fb923c', // Tùy chọn ghi đè màu ngay lúc gọi
});`}</pre>
          </section>

          {/* Method 2 */}
          <section className="p-4 rounded-xl bg-[#0c0d14] border border-studio-border space-y-2">
            <div className="flex items-center gap-2 text-indigo-300 font-bold text-sm">
              <Cpu className="w-4 h-4" />
              <span>Cách 2 (Dùng nhiều VFX trong cùng máy): Import trực tiếp @vfx-vault/core</span>
            </div>
            <p className="text-zinc-400">
              Vì các dự án game của bạn cùng nằm trong <code className="text-indigo-300">c:\cty\</code>, cài local 1 dòng lệnh duy nhất (hỗ trợ Tree-shaking — dùng 3 hiệu ứng chỉ tốn ~8 KB):
            </p>
            <pre className="p-3 rounded-lg bg-[#07080d] border border-studio-border font-mono text-[11px] text-indigo-300 overflow-x-auto">{`# Chạy trong thư mục dự án game của bạn (VD: c:\\cty\\sena_new_x2)
npm install file:../vfx-vault/packages/vfx-core

// Gọi trọn bộ VFX + SFX + Game Feel Motion chỉ từ 1 kho siêu nhẹ:
import { createVFX, createSFX, swordSlash, swordWhooshSfx, triggerHitFeedback } from '@vfx-vault/core';
vfx.play(swordSlash, { x: 400, y: 260, params: { color: '#fb923c' } });
sfx.play(swordWhooshSfx, { pitchJitter: 25 });
triggerHitFeedback(enemyEl, { hitStopMs: 55, knockback: 28 });`}</pre>
          </section>

          {/* Method 3 */}
          <section className="p-4 rounded-xl bg-[#0c0d14] border border-studio-border space-y-2">
            <div className="flex items-center gap-2 text-fuchsia-300 font-bold text-sm">
              <Layers className="w-4 h-4" />
              <span>Cách 3: Three.js / PixiJS / Phaser / Canvas Game Loop</span>
            </div>
            <ul className="list-disc pl-5 space-y-1 text-zinc-400">
              <li>
                <strong className="text-zinc-200">Overlay 30 giây:</strong> Gọi <code className="text-cyan-300">createVFX(gameWrapperDiv)</code> để vẽ mượt lên trên canvas WebGL/Phaser/Three.js mà không đụng vòng lặp game.
              </li>
              <li>
                <strong className="text-zinc-200">Shared Canvas 2D Loop:</strong> Truyền <code className="text-cyan-300">autoLoop: false, clearEachFrame: false</code> rồi gọi <code className="text-cyan-300">vfx.update(dt); vfx.render(ctx);</code> để đồng bộ camera & thứ tự lớp.
              </li>
              <li>
                <strong className="text-zinc-200">WebGL Shaders:</strong> Chọn tab <strong className="text-zinc-200">Lấy Code → Game Engine</strong> để copy thẳng <code className="text-fuchsia-300">THREE.ShaderMaterial</code> và mã GLSL gốc.
              </li>
            </ul>
          </section>

          {/* Method 4 */}
          <section className="p-4 rounded-xl bg-[#0c0d14] border border-studio-border space-y-2">
            <div className="flex items-center gap-2 text-amber-300 font-bold text-sm">
              <Film className="w-4 h-4" />
              <span>Cách 4: Unity / Godot / Cocos Creator (Xuất Spritesheet PNG)</span>
            </div>
            <p className="text-zinc-400">
              Chuyển sang tab <strong className="text-zinc-200">Xuất Sprite</strong> ở cột phải → chọn kích thước frame (`128/256/512px`) & số frame (`8–24f`) → bấm <strong className="text-zinc-200">Render Spritesheet PNG</strong> để tải ảnh PNG nền trong suốt + file JSON Atlas.
            </p>
          </section>

          {/* Authoring new effects */}
          <section className="p-4 rounded-xl bg-[#0c0d14] border border-studio-border space-y-2">
            <div className="flex items-center gap-2 text-cyan-300 font-bold text-sm">
              <FolderPlus className="w-4 h-4" />
              <span>Mở rộng kho: Thêm hiệu ứng mới của riêng bạn</span>
            </div>
            <p className="text-zinc-400">
              Chỉ cần khai báo thêm 1 object <code className="text-cyan-300">CanvasEffectDef</code> hoặc <code className="text-fuchsia-300">WebGLEffectDef</code> trong{' '}
              <code className="text-zinc-200">packages/vfx-core/src/effects/</code> và đăng ký vào <code className="text-zinc-200">ALL_EFFECTS</code> — Studio sẽ tự động sinh UI thanh kéo, biến thể, xuất code và xuất spritesheet!
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
