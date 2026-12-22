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
page {
  background: var(--bg);
  color: var(--fg);
  font-family: -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif;
  font-size: 14px;
}
/* 通用样式 */
.screen {
  padding: 0 16px 96px;
}
.statusbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 14px 20px 6px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
}
.navbar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 4px 12px;
}
.back {
  width: 26px;
  height: 26px;
  border: 1px solid var(--border);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--muted);
  flex: none;
}
.nav-title {
  font-size: 16px;
  font-weight: 600;
}
.nav-act {
  margin-left: auto;
  font-size: 13px;
  color: var(--primary);
}
.h-title {
  font-size: 20px;
  font-weight: 700;
  padding: 6px 4px 2px;
}
.h-sub {
  font-size: 12px;
  color: var(--muted);
  padding: 2px 4px 12px;
}
.card {
  background: var(--card);
  border: 1px solid var(--border);
  border-radius: 14px;
  padding: 14px;
  margin-bottom: 12px;
}
.card-t {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}
.card-t .tt {
  font-size: 14px;
  font-weight: 600;
}
.card-t .more {
  font-size: 12px;
  color: var(--muted);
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
.btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding: 12px;
  border-radius: 12px;
  background: var(--primary);
  color: #fff;
  font-size: 15px;
  font-weight: 600;
  box-sizing: border-box;
}
.btn.ghost {
  background: var(--secondary);
  color: var(--fg);
}
.btn.sm {
  width: auto;
  padding: 7px 14px;
  font-size: 13px;
  border-radius: 9px;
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
.tag {
  display: inline-flex;
  align-items: center;
  padding: 3px 9px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 600;
}
.t-blue {
  background: var(--primary-bg);
  color: var(--primary);
}
.t-coral {
  background: rgba(224, 90, 78, 0.14);
  color: #e05a4e;
}
.t-amber {
  background: rgba(185, 127, 14, 0.14);
  color: #b97f0e;
}
.t-purple {
  background: rgba(122, 90, 208, 0.14);
  color: #7a5ad0;
}
.t-teal {
  background: rgba(15, 157, 143, 0.14);
  color: #0f9d8f;
}
.t-green {
  background: rgba(46, 158, 91, 0.14);
  color: #2e9e5b;
}
.t-red {
  background: rgba(214, 69, 69, 0.14);
  color: #d64545;
}
.t-gray {
  background: var(--secondary);
  color: var(--muted);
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
.check {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  border: 1.5px solid var(--border);
  flex: none;
}
.check.done {
  background: #2e9e5b;
  border-color: #2e9e5b;
  position: relative;
}
.check.done::after {
  content: '';
  position: absolute;
  left: 6px;
  top: 3px;
  width: 5px;
  height: 9px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}
.code {
  font-family: ui-monospace, Menlo, monospace;
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 2px;
}
.sect {
  font-size: 12px;
  color: var(--muted);
  font-weight: 600;
  padding: 10px 4px 8px;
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
