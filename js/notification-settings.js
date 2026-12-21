(() => {
  const $ = selector => document.querySelector(selector);
  const preferenceFields = [
    'message_sound_enabled',
    'login_alerts_enabled',
    'login_sound_enabled',
    'vibration_enabled',
    'device_notifications_enabled'
  ];
  const controls = {
    message_sound_enabled: '#message-sound-enabled',
    login_alerts_enabled: '#login-alerts-enabled',
    login_sound_enabled: '#login-sound-enabled',
    vibration_enabled: '#vibration-enabled',
    device_notifications_enabled: '#device-notifications-enabled'
  };
  let currentUser = null;

  function setStatus(selector, message, isError) {
    const node = $(selector);
    if (!node) return;
    node.textContent = message;
    node.classList.toggle('is-error', !!isError);
  }

  function notificationPermissionText() {
    if (typeof window.Notification !== 'function') return 'This browser does not provide device notification permission. In-app sound and supported vibration can still work.';
    if (window.Notification.permission === 'granted') return 'Device notification permission is enabled.';
    if (window.Notification.permission === 'denied') return 'Notifications are blocked by your browser or phone settings. Allow notifications for Frnxup in your device settings.';
    return 'Permission has not been requested yet. Tap “Enable device notifications” to allow Frnxup alerts.';
  }

  async function saveSettings(showToast) {
    if (!currentUser) throw new Error('Please sign in to update notification settings.');
    const values = {};
    preferenceFields.forEach(key => { values[key] = $(controls[key]).checked; });
    const { error } = await FX.client.from('frnxup_user_preferences').upsert({
      user_id: currentUser.id,
      ...values,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id' });
    if (error) throw error;
    window.FXAlertTools?.updatePreferences?.(values);
    setStatus('#notification-settings-status', 'Your notification preferences have been saved.', false);
    if (showToast) FX.toast?.('Notification settings saved.');
    return values;
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const saveButton = $('#save-notification-settings');
    try {
      await FX.loadUser();
      if (!FX.user) {
        location.replace(`/Auth/index.html?next=${encodeURIComponent(location.pathname + location.search)}`);
        return;
      }
      currentUser = FX.user;
      const { data, error } = await FX.client.from('frnxup_user_preferences')
        .select(preferenceFields.join(','))
        .eq('user_id', currentUser.id)
        .maybeSingle();
      if (error) throw error;
      const prefs = data || {};
      preferenceFields.forEach(key => { $(controls[key]).checked = prefs[key] !== false; });
      setStatus('#device-notification-status', notificationPermissionText(), false);
    } catch (error) {
      setStatus('#notification-settings-status', error?.message || 'Could not load notification settings.', true);
      return;
    }

    saveButton.addEventListener('click', async () => {
      saveButton.disabled = true;
      setStatus('#notification-settings-status', 'Saving…', false);
      try { await saveSettings(true); }
      catch (error) { setStatus('#notification-settings-status', error?.message || 'Could not save your settings.', true); }
      finally { saveButton.disabled = false; }
    });

    $('#test-message-sound').addEventListener('click', () => {
      const played = window.FXAlertTools?.playTestSound?.();
      if (!played) setStatus('#notification-settings-status', 'This device could not play the test tone. Check its media volume and try again.', true);
      else setStatus('#notification-settings-status', 'Playing the Frnxup test tone.', false);
    });

    $('#test-vibration').addEventListener('click', () => {
      const vibrated = window.FXAlertTools?.testVibration?.();
      setStatus('#vibration-test-result', vibrated ? 'Vibration test sent.' : 'Vibration is not supported or is disabled on this device.', !vibrated);
    });

    $('#enable-device-notifications').addEventListener('click', async () => {
      const permission = await window.FXAlertTools?.requestDevicePermission?.();
      setStatus('#device-notification-status', notificationPermissionText(), permission !== 'granted');
      if (permission === 'granted') {
        $('#device-notifications-enabled').checked = true;
        try { await saveSettings(false); }
        catch (error) { setStatus('#notification-settings-status', error?.message || 'Permission was granted, but the preference could not be saved.', true); }
      } else if (permission === 'unsupported') {
        setStatus('#device-notification-status', notificationPermissionText(), true);
      }
    });

    $('#test-device-notification').addEventListener('click', () => {
      const result = window.FXAlertTools?.sendTestDeviceNotification?.();
      if (result === 'granted' || result === 'default') {
        setStatus('#device-notification-status', 'Allow device notifications first, then try the test again.', true);
      } else if (result === 'denied') {
        setStatus('#device-notification-status', notificationPermissionText(), true);
      } else if (result === 'unsupported') {
        setStatus('#device-notification-status', 'This browser does not support notification banners from this page.', true);
      } else {
        setStatus('#device-notification-status', 'Test notification sent.', false);
      }
    });
  });
})();
