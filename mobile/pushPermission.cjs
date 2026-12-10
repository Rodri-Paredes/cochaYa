async function reconcilePushPermission({permissionGranted, token, deactivate, clearToken}) {
  if (!token) return false;
  if (permissionGranted) return true;
  await deactivate(token);
  await clearToken();
  return false;
}

module.exports = {reconcilePushPermission};
