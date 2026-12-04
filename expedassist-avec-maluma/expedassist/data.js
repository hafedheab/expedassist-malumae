// Shared storage adapter for the explorer app and the standalone admin dashboard.
const DB = (() => {
  const ACCOUNT_KEY = 'expedassist-demo-accounts';
  const EMERGENCY_PREFIX = 'expedassist-emergency-events:';
  const ADMIN_PREFIX = 'ea_';
  const ADMINS_KEY = 'admins';
  const DEFAULT_SETTINGS = {
    mission: 'وحدي في ناميب',
    tasks: ['تحقق من المعدات', 'تجهيز الروبوت QrX16', 'مراجعة مخزون الماء والطاقة', 'تسجيل ملاحظات بيئية', 'إرسال التقرير اليومي'],
    adminEmail: 'admin@expedassist.com',
    adminPass: null
  };

  function read(key, fallback) {
    const raw = localStorage.getItem(ADMIN_PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  }

  function write(key, value) {
    localStorage.setItem(ADMIN_PREFIX + key, JSON.stringify(value));
  }

  function readAccounts() {
    const raw = localStorage.getItem(ACCOUNT_KEY);
    if (raw === null) return [];
    const accounts = JSON.parse(raw);
    if (!Array.isArray(accounts) || !accounts.every(account =>
      account && typeof account.name === 'string' && typeof account.email === 'string'
      && typeof account.salt === 'string' && typeof account.passwordHash === 'string'
      && typeof account.profileComplete === 'boolean')) {
      throw new Error('Stored ExpedAssist accounts have an invalid format.');
    }
    return accounts;
  }

  function emergencyEvents() {
    const events = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(EMERGENCY_PREFIX)) continue;
      const userId = key.slice(EMERGENCY_PREFIX.length);
      const stored = JSON.parse(localStorage.getItem(key));
      if (!Array.isArray(stored)) throw new Error(`Invalid emergency log for ${userId}.`);
      stored.forEach((event, index) => {
        if (!event || typeof event.message !== 'string' || typeof event.time !== 'number') return;
        const type = /SOS|استغاثة/i.test(event.message) ? 'sos' : 'emergency';
        events.push({
          id: `${userId}:${event.time}:${index}`,
          type,
          text: event.message,
          userId,
          time: event.time
        });
      });
    }
    return events;
  }

  function allActivity() {
    return [...read('activity', []), ...emergencyEvents()]
      .sort((a, b) => b.time - a.time);
  }

  function users() {
    return readAccounts().map(account => ({
      id: account.email,
      name: account.name,
      email: account.email,
      role: account.role || null,
      goal: account.goal || null,
      duration: account.duration || null,
      created: Number(account.createdAt) || 0,
      lastSeen: Number(account.lastSeen) || 0
    }));
  }

  const api = {
    now: () => Date.now(),
    dayKey: time => new Date(time).toISOString().slice(0, 10),
    async hash(value) {
      const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ea:' + value));
      return [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('');
    },
    settings() {
      return { ...DEFAULT_SETTINGS, ...read('settings', {}) };
    },
    saveSettings(settings) {
      write('settings', { ...api.settings(), ...settings });
    },
    admins() {
      return read(ADMINS_KEY, []);
    },
    addAdmin({ name, email, passwordHash }) {
      const admin = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        name: name.trim(),
        email: email.trim().toLowerCase(),
        passwordHash,
        created: Date.now()
      };
      write(ADMINS_KEY, [...api.admins(), admin]);
      return admin;
    },
    users,
    saveUsers(nextUsers) {
      const byEmail = new Map(nextUsers.map(user => [user.email, user]));
      const accounts = readAccounts().map(account => {
        const user = byEmail.get(account.email);
        return user ? { ...account, role: user.role, goal: user.goal, duration: user.duration } : account;
      });
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(accounts));
    },
    findByEmail(email) {
      return users().find(user => user.email === email.trim().toLowerCase());
    },
    getUser(id) {
      return users().find(user => user.id === id);
    },
    deleteUser(id) {
      const accounts = readAccounts().filter(account => account.email !== id);
      localStorage.setItem(ACCOUNT_KEY, JSON.stringify(accounts));
      write('tasks', api.tasks().filter(task => task.userId !== id));
      write('robots', api.robots().filter(robot => robot.userId !== id));
      write('reports', api.reports().filter(report => report.userId !== id));
      write('activity', read('activity', []).filter(activity => activity.userId !== id));
      localStorage.removeItem(EMERGENCY_PREFIX + id);
      if (sessionStorage.getItem('expedassist-demo-session') === id) {
        sessionStorage.removeItem('expedassist-demo-session');
      }
      if (localStorage.getItem('expedassist-demo-remembered-session') === id) {
        localStorage.removeItem('expedassist-demo-remembered-session');
      }
      api.log('user-delete', `حذف حساب المستخدم: ${id}`);
    },
    isOnline(user) {
      return Date.now() - user.lastSeen < 15 * 60 * 1000;
    },
    activity: allActivity,
    log(type, text, userId = null) {
      write('activity', [
        { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, type, text, userId, time: Date.now() },
        ...read('activity', [])
      ].slice(0, 500));
    },
    tasks() {
      return read('tasks', []);
    },
    addTask(userId, title) {
      const task = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, userId, title, done: false, date: api.dayKey(Date.now()), created: Date.now() };
      write('tasks', [...api.tasks(), task]);
      return task;
    },
    toggleTask(id) {
      write('tasks', api.tasks().map(task => task.id === id ? { ...task, done: !task.done, doneAt: Date.now() } : task));
    },
    isLate(task) {
      return !task.done && task.date < api.dayKey(Date.now());
    },
    alerts() {
      const readIds = new Set(read('read-alerts', []));
      return emergencyEvents().filter(event => event.type === 'sos')
        .map(event => ({ ...event, read: readIds.has(event.id) }));
    },
    markAlertsRead() {
      write('read-alerts', api.alerts().map(alert => alert.id));
    },
    robots() {
      return read('robots', []);
    },
    connectRobot(userId, robot) {
      write('robots', [{ userId, robot, time: Date.now() }, ...api.robots().filter(item =>
        item.userId !== userId || item.robot !== robot)]);
    },
    reports() {
      return read('reports', []);
    },
    addReport(userId) {
      write('reports', [{ id: `${Date.now()}`, userId, time: Date.now() }, ...api.reports()]);
    },
    exportAll() {
      const settings = api.settings();
      delete settings.adminPass;
      const admins = api.admins().map(({ passwordHash, ...admin }) => admin);
      return {
        users: users(),
        activity: allActivity(),
        tasks: api.tasks(),
        alerts: api.alerts(),
        robots: api.robots(),
        reports: api.reports(),
        settings,
        admins
      };
    }
  };

  return api;
})();
