const listeners = [];

export function subscribeToAchievementNotifications(callback) {
  listeners.push(callback);

  return () => {
    const index = listeners.indexOf(callback);

    if (index !== -1) {
      listeners.splice(index, 1);
    }
  };
}

export function sendAchievementNotification(achievement) {
  listeners.forEach((callback) => {
    callback(achievement);
  });
}