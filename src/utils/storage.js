const prefix = 'myelink_';

export const getRegisteredUsers = () => {
    let users = JSON.parse(localStorage.getItem(prefix + 'registered_users')) || [];
    
    // Ensure admin user always exists if it was missed or cleared
    const adminExists = users.find(u => u.email === 'admin@myelink.org');
    if (!adminExists) {
        users.push({
            name: 'Admin User',
            email: 'admin@myelink.org',
            password: 'admin1234',
            role: 'admin'
        });
        localStorage.setItem(prefix + 'registered_users', JSON.stringify(users));
    }
    return users;
};

export const addRegisteredUser = (user) => {
    const users = getRegisteredUsers();
    if (!users.find(u => u.email === user.email)) {
        localStorage.setItem(prefix + 'registered_users', JSON.stringify([...users, user]));
        return true;
    }
    return false;
};

export const updateUserPassword = (email, newPassword) => {
    const users = getRegisteredUsers();
    const updatedUsers = users.map(u => u.email === email ? { ...u, password: newPassword } : u);
    localStorage.setItem(prefix + 'registered_users', JSON.stringify(updatedUsers));
};

export const getUser = () => JSON.parse(localStorage.getItem(prefix + 'user'));
export const setUser = (data) => localStorage.setItem(prefix + 'user', JSON.stringify(data));

export const getMedical = () => JSON.parse(localStorage.getItem(prefix + 'medical')) || { currentEDSS: 3.0, medications: '', symptoms: [] };
export const setMedical = (data) => localStorage.setItem(prefix + 'medical', JSON.stringify(data));

export const getSessions = () => JSON.parse(localStorage.getItem(prefix + 'sessions')) || [];

export const getBaselineData = () => {
    const sessions = getSessions();
    if (sessions.length < 3) return null;
    
    // Average first 3 sessions
    const setup = sessions.slice(0, 3);
    const avgEDSS = setup.reduce((acc, s) => acc + s.pseudoEDSS, 0) / 3;
    const avgDrawing = setup.reduce((acc, s) => acc + (s.drawingAccuracy || 0), 0) / 3;
    const avgMobility = setup.reduce((acc, s) => acc + (s.mobilityScore || 0), 0) / 3;
    const avgPinching = setup.reduce((acc, s) => acc + (s.pinchingScore || 0), 0) / 3;
    
    return {
        pseudoEDSS: avgEDSS,
        drawingAccuracy: avgDrawing,
        mobilityScore: avgMobility,
        pinchingScore: avgPinching,
        isSetupComplete: true
    };
};

export const addSession = (session) => {
  const sessions = getSessions();
  localStorage.setItem(prefix + 'sessions', JSON.stringify([...sessions, session]));
};

export const getNotifications = () => JSON.parse(localStorage.getItem(prefix + 'notifications')) || [];
export const addNotification = (notif) => {
  const notifs = getNotifications();
  localStorage.setItem(prefix + 'notifications', JSON.stringify([{ id: Date.now(), timestamp: new Date().toISOString(), read: false, ...notif }, ...notifs]));
};
export const markNotificationRead = (id) => {
  const notifs = getNotifications().map(n => n.id === id ? { ...n, read: true } : n);
  localStorage.setItem(prefix + 'notifications', JSON.stringify(notifs));
};

export const getAdminPatients = () => JSON.parse(localStorage.getItem(prefix + 'admin_patients')) || [];
export const setAdminPatients = (data) => localStorage.setItem(prefix + 'admin_patients', JSON.stringify(data));

export const getSystemAlerts = () => JSON.parse(localStorage.getItem(prefix + 'system_alerts')) || [];
export const addSystemAlert = (alert) => {
  const alerts = getSystemAlerts();
  localStorage.setItem(prefix + 'system_alerts', JSON.stringify([{ id: Date.now(), timestamp: new Date().toISOString(), ...alert }, ...alerts]));
};

export const getOnboardingDone = () => localStorage.getItem(prefix + 'onboarding_done') === 'true';
export const setOnboardingDone = () => localStorage.setItem(prefix + 'onboarding_done', 'true');

export const getTestState = () => JSON.parse(localStorage.getItem(prefix + 'test_state')) || { drawingAccuracy: null, mobilityScore: null, pinchingScore: null };
export const updateTestState = (data) => {
  const current = getTestState();
  localStorage.setItem(prefix + 'test_state', JSON.stringify({ ...current, ...data }));
};
export const clearTestState = () => localStorage.removeItem(prefix + 'test_state');

export const clearAll = () => {
    Object.keys(localStorage).forEach(key => {
        if(key.startsWith(prefix) && key !== prefix + 'onboarding_done') {
            localStorage.removeItem(key);
        }
    });
};
