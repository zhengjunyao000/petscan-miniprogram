/**
 * 通用工具函数
 */

/**
 * 格式化日期显示（今天/昨天/N天前）
 * @param {string} dateStr - 'YYYY-MM-DD'
 * @param {string} timeStr - 'HH:MM'
 * @returns {string}
 */
function formatRelativeDate(dateStr, timeStr) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(dateStr)
  target.setHours(0, 0, 0, 0)
  const diff = Math.floor((today - target) / 86400000)
  if (diff === 0) return `今天 ${timeStr}`
  if (diff === 1) return `昨天 ${timeStr}`
  return `${diff}天前`
}

/**
 * 根据分数返回状态
 * @param {number} score
 * @returns {'normal'|'warn'|'danger'}
 */
function scoreToStatus(score) {
  if (score >= 80) return 'normal'
  if (score >= 60) return 'warn'
  return 'danger'
}

/**
 * 获取当前时间字符串 HH:MM
 * @returns {string}
 */
function getCurrentTime() {
  const now = new Date()
  const h = String(now.getHours()).padStart(2, '0')
  const m = String(now.getMinutes()).padStart(2, '0')
  return `${h}:${m}`
}

/**
 * 获取当前日期字符串 YYYY-MM-DD
 * @returns {string}
 */
function getCurrentDate() {
  return new Date().toISOString().slice(0, 10)
}

module.exports = {
  formatRelativeDate,
  scoreToStatus,
  getCurrentTime,
  getCurrentDate
}
