// 当前版本：语义版本号在这里手改；构建标识（源码短哈希）与构建日期由 build.cjs 构建时写入。
const APP_VERSION = { no: '1.0.0', build: 'dev', date: 'dev' };
// 控制台顶部显示的一行版本信息
function versionText() {
  return '版本 ' + APP_VERSION.no + ' · 构建 ' + APP_VERSION.build + ' · ' + APP_VERSION.date;
}
