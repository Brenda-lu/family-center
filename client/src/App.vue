<script setup lang="ts">
import { onLaunch } from '@dcloudio/uni-app'
onLaunch(() => {
  // TODO: 用本地刷新令牌恢复会话（对接 /api/client/auth/refresh）
})
</script>

<style>
@import './static/css/index.scss';
:root {
  --bg: #f4f5f7;
  --card: #ffffff;
  --fg: #1c1e21;
  --muted: #6b7280;
  --border: #e3e5e9;
  --secondary: #eef0f3;
  --primary: #153f37;
  --primary-bg: #e9f1ee;
}
@media (prefers-color-scheme: dark) {
  :root {
    --bg: #141518;
    --card: #22242a;
    --fg: #e8eaee;
    --muted: #9aa0aa;
    --border: #34373d;
    --secondary: #2c2f36;
    --primary: #4d8a79;
    --primary-bg: #1e312b;
  }
}
/* 通用样式 */
.screen {
  padding: 0 16px 96px;
}
.h-title {
  font-size: 20px;
  font-weight: 700;
  padding: 6px 4px 2px;
}
.row {
  display: flex;
  align-items: center;
  gap: 10px;
}
.grow {
  flex: 1;
  min-width: 0;
}
.small {
  font-size: 12px;
  color: var(--muted);
}
.chip {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  border: 1px solid var(--border);
  border-radius: 999px;
  font-size: 12px;
  color: var(--muted);
  margin: 0 8px 8px 0;
  background: var(--card);
}
.chip.on {
  background: var(--primary-bg);
  color: var(--primary);
  border-color: var(--primary);
}
.input-box {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--secondary);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 12px 14px;
  font-size: 14px;
  margin-bottom: 12px;
}
.input-box input {
  flex: 1;
  font-size: 14px;
  color: var(--fg);
}
.avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--primary-bg);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  font-weight: 600;
  flex: none;
}
.avatar.s {
  width: 28px;
  height: 28px;
  font-size: 11px;
}
.code {
  font-family: ui-monospace, Menlo, monospace;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 2px;
}
.float-btn {
  position: fixed;
  right: 16px;
  bottom: 100px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  font-size: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
