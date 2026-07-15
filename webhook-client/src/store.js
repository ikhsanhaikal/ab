const received = [];

function record(eventType, payload) {
  const entry = {
    eventType,
    payload,
    receivedAt: new Date().toISOString(),
  };
  received.push(entry);
  return entry;
}

function all() {
  return received;
}

module.exports = { record, all };
