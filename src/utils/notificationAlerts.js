
const STORAGE_KEY = "codepilot_notification_preferences";

const DEFAULT_PREFERENCES = {
  soundEnabled: false,
  desktopEnabled: false,
};

let audioContext = null;

// ==========================================
// GET NOTIFICATION PREFERENCES
// ==========================================

export const getNotificationPreferences = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return { ...DEFAULT_PREFERENCES };
    }

    const parsed = JSON.parse(saved);

    return {
      soundEnabled: parsed.soundEnabled === true,
      desktopEnabled: parsed.desktopEnabled === true,
    };
  } catch (error) {
    console.error("Unable to load preferences:", error);
    return { ...DEFAULT_PREFERENCES };
  }
};

// ==========================================
// SAVE NOTIFICATION PREFERENCES
// ==========================================

export const saveNotificationPreferences = (preferences) => {
  const updated = {
    soundEnabled: preferences.soundEnabled === true,
    desktopEnabled: preferences.desktopEnabled === true,
  };

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updated)
    );
  } catch (error) {
    console.error("Unable to save preferences:", error);
  }

  return updated;
};

// ==========================================
// UNLOCK AUDIO
// ==========================================

export const unlockNotificationAudio = async () => {
  try {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) {
      return false;
    }

    if (!audioContext) {
      audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    return audioContext.state === "running";
  } catch (error) {
    console.error("Unable to enable audio:", error);
    return false;
  }
};

// ==========================================
// PLAY NOTIFICATION SOUND
// ==========================================

export const playNotificationSound = () => {
  try {
    if (!audioContext || audioContext.state !== "running") {
      return false;
    }

    const tones = [
      { frequency: 740, start: 0 },
      { frequency: 980, start: 0.15 },
    ];

    tones.forEach((tone) => {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = "sine";

      oscillator.frequency.setValueAtTime(
        tone.frequency,
        audioContext.currentTime + tone.start
      );

      gain.gain.setValueAtTime(
        0,
        audioContext.currentTime + tone.start
      );

      gain.gain.linearRampToValueAtTime(
        0.12,
        audioContext.currentTime + tone.start + 0.02
      );

      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + tone.start + 0.13
      );

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.start(audioContext.currentTime + tone.start);

      oscillator.stop(
        audioContext.currentTime + tone.start + 0.14
      );
    });

    return true;
  } catch (error) {
    console.error("Unable to play sound:", error);
    return false;
  }
};

// ==========================================
// REQUEST DESKTOP NOTIFICATION PERMISSION
// ==========================================

export const requestDesktopNotificationPermission = async () => {
  try {
    if (!("Notification" in window)) {
      return {
        success: false,
        permission: "unsupported",
        message: "Desktop notifications are not supported.",
      };
    }

    let permission = window.Notification.permission;

    if (permission === "default") {
      permission = await window.Notification.requestPermission();
    }

    if (permission === "granted") {
      return {
        success: true,
        permission,
        message: "Desktop notifications enabled.",
      };
    }

    if (permission === "denied") {
      return {
        success: false,
        permission,
        message: "Allow notifications in your browser settings.",
      };
    }

    return {
      success: false,
      permission,
      message: "Notification permission was not granted.",
    };
  } catch (error) {
    console.error("Permission error:", error);

    return {
      success: false,
      permission: "error",
      message: "Unable to request notification permission.",
    };
  }
};

// ==========================================
// SHOW DESKTOP NOTIFICATION
// ==========================================

export const showDesktopNotification = (notification) => {
  try {
    if (
      !("Notification" in window) ||
      window.Notification.permission !== "granted"
    ) {
      return false;
    }

    const desktopNotification = new window.Notification(
      notification.title || "CodePilot Notification",
      {
        body: notification.message || "You have a new update.",
        tag: `codepilot-${notification._id || Date.now()}`,
        silent: true,
      }
    );

    desktopNotification.onclick = () => {
      window.focus();

      const destination = notification.link;

      if (
        typeof destination === "string" &&
        destination.startsWith("/") &&
        !destination.startsWith("//")
      ) {
        window.location.assign(destination);
      }

      desktopNotification.close();
    };

    return true;
  } catch (error) {
    console.error("Desktop notification error:", error);
    return false;
  }
};

// ==========================================
// TRIGGER NOTIFICATION ALERT
// ==========================================

export const triggerNotificationAlert = (notification) => {
  const preferences = getNotificationPreferences();

  let soundPlayed = false;
  let desktopShown = false;

  if (preferences.soundEnabled) {
    soundPlayed = playNotificationSound();
  }

  if (
    preferences.desktopEnabled &&
    "Notification" in window &&
    window.Notification.permission === "granted"
  ) {
    desktopShown = showDesktopNotification(notification);
  }

  return {
    soundPlayed,
    desktopShown,
  };
};
