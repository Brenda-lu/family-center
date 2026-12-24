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
</style>
