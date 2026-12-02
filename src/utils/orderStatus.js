const WORK_STATUSES = ['Baru', 'Diproses', 'Selesai'];

const ALLOWED_TRANSITIONS = {
  Baru: ['Diproses'],
  Diproses: ['Selesai'],
  Selesai: []
};

function canTransition(from, to) {
  return (ALLOWED_TRANSITIONS[from] || []).includes(to);
}

function assertTransition(from, to) {
  if (!WORK_STATUSES.includes(to)) {
    const error = new Error(`Status "${to}" tidak dikenal.`);
    error.code = 'INVALID_STATUS';
    throw error;
  }

  if (!canTransition(from, to)) {
    const error = new Error(
      `Transisi status dari "${from}" ke "${to}" tidak diizinkan. Alur yang benar: Baru -> Diproses -> Selesai.`
    );
    error.code = 'INVALID_TRANSITION';
    throw error;
  }

  return true;
}

module.exports = {
  WORK_STATUSES,
  ALLOWED_TRANSITIONS,
  canTransition,
  assertTransition
};
