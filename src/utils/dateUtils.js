export function getLocalDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseLocalDateKey(dateKey) {
  if (!dateKey || typeof dateKey !== 'string') {
    return new Date();
  }
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 0, 0, 0, 0);
}

export function getEndOfLocalDay(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 23, 59, 59, 999);
}

export function addDaysToDateKey(dateKey, days) {
  const base = parseLocalDateKey(dateKey);
  base.setDate(base.getDate() + days);
  return getLocalDateKey(base);
}

/**
 * Computes whole calendar days between two YYYY-MM-DD local date keys.
 * Uses UTC normalization of calendar components so DST transitions never cause off-by-one bugs.
 */
export function diffCalendarDays(fromDateKey, toDateKey) {
  const [fy, fm, fd] = fromDateKey.split('-').map(Number);
  const [ty, tm, td] = toDateKey.split('-').map(Number);
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86400000);
}

export function formatCountdown(msRemaining, daysRemaining) {
  if (msRemaining < 0) {
    const overdueMs = Math.abs(msRemaining);
    const overdueHours = Math.floor(overdueMs / 3600000);
    const overdueDays = Math.abs(daysRemaining);
    if (overdueDays >= 1) {
      return `Expired ${overdueDays} ${overdueDays === 1 ? 'day' : 'days'} ago`;
    }
    return `Expired ${Math.max(1, overdueHours)} ${overdueHours === 1 ? 'hour' : 'hours'} ago`;
  }

  const totalMinutes = Math.floor(msRemaining / 60000);
  const totalHours = Math.floor(msRemaining / 3600000);

  if (totalHours < 1) {
    const mins = Math.max(1, totalMinutes);
    return `${mins} ${mins === 1 ? 'minute' : 'minutes'} left`;
  }

  if (totalHours < 24) {
    return `${totalHours} ${totalHours === 1 ? 'hour' : 'hours'} left`;
  }

  if (daysRemaining <= 1) {
    const extraHours = totalHours % 24;
    if (extraHours > 0) {
      return `1 day, ${extraHours}h left`;
    }
    return '1 day left';
  }

  return `${daysRemaining} days left`;
}

export function getExpiryMetrics(expiryDateKey, now = new Date()) {
  const todayKey = getLocalDateKey(now);
  const daysRemaining = diffCalendarDays(todayKey, expiryDateKey);
  const endTs = getEndOfLocalDay(expiryDateKey).getTime();
  const msRemaining = endTs - now.getTime();

  let escapeGroup = 'safe';
  if (msRemaining < 0 || daysRemaining < 0) {
    escapeGroup = 'expired';
  } else if (daysRemaining <= 1) {
    escapeGroup = 'critical';
  } else if (daysRemaining <= 5) {
    escapeGroup = 'warning';
  }

  let pantryStatus = 'green';
  if (escapeGroup === 'expired' || escapeGroup === 'critical') {
    pantryStatus = 'red';
  } else if (escapeGroup === 'warning') {
    pantryStatus = 'yellow';
  }

  return {
    daysRemaining,
    msRemaining,
    escapeGroup,
    pantryStatus,
    countdownText: formatCountdown(msRemaining, daysRemaining)
  };
}
