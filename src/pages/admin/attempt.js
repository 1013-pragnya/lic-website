// Runs a save and tells the admin if it failed. Returns true only when it worked.
export const attempt = async (action) => {
  try {
    await action();
    return true;
  } catch (err) {
    alert(`Not saved: ${err.message}`);
    return false;
  }
};
