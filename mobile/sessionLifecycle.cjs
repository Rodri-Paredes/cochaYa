'use strict';

function createSessionLifecycle({read, readRaw, write, remove}) {
  let generation = 0;
  let writes = Promise.resolve();
  let refreshBlocked = false;

  function enqueue(operation) {
    const result = writes.then(operation, operation);
    writes = result.catch(() => {});
    return result;
  }

  function invalidate() {
    generation += 1;
    return generation;
  }

  function save(session) {
    const expectedGeneration = invalidate();
    return enqueue(async () => {
      if (generation !== expectedGeneration) return false;
      await write(session);
      if (generation !== expectedGeneration) return false;
      refreshBlocked = false;
      return true;
    });
  }

  function beginLogout() {
    refreshBlocked = true;
    return invalidate();
  }

  function saveRefreshedToken({expectedGeneration, userId, refreshToken, token}) {
    return enqueue(async () => {
      if (generation !== expectedGeneration) return null;
      const current = await read();
      if (generation !== expectedGeneration || current?._id !== userId || current?.refreshToken !== refreshToken) return null;
      const next = {...current, token};
      await write(next);
      return generation === expectedGeneration ? next : null;
    });
  }

  function mergeProfile({userId, profile}) {
    return enqueue(async () => {
      const current = await read();
      if (current?._id !== userId) return null;
      const next = {...current, ...profile};
      await write(next);
      return next;
    });
  }

  function clearAtGeneration({expectedGeneration, userId, refreshToken}) {
    return enqueue(async () => {
      if (generation !== expectedGeneration) return false;
      const current = await read();
      if (generation !== expectedGeneration) return false;
      if (!current) return true;
      if (current._id !== userId || (refreshToken && current.refreshToken !== refreshToken)) return false;
      await remove();
      return generation === expectedGeneration;
    });
  }

  function clearCurrent(identity) {
    const expectedGeneration = invalidate();
    return clearAtGeneration({...identity, expectedGeneration});
  }

  function clearRawIfCurrent(expectedRaw) {
    const expectedGeneration = generation;
    return enqueue(async () => {
      if (generation !== expectedGeneration || !readRaw) return false;
      const currentRaw = await readRaw();
      if (generation !== expectedGeneration || currentRaw !== expectedRaw) return false;
      await remove();
      return generation === expectedGeneration;
    });
  }

  return {
    get generation() { return generation; },
    get canRefresh() { return !refreshBlocked; },
    invalidate,
    beginLogout,
    save,
    saveRefreshedToken,
    mergeProfile,
    clearAtGeneration,
    clearCurrent,
    clearRawIfCurrent,
  };
}

module.exports = {createSessionLifecycle};
