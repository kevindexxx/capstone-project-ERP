const test = require('node:test');
const assert = require('node:assert/strict');

const { authorizeRoles } = require('../../src/middlewares/auth.middleware');
const {
  createUserSchema,
  updateUserSchema,
  listUsersQuerySchema
} = require('../../src/validators/users.validator');
const {
  createMasterProductSchema,
  updateMasterProductSchema,
  listMasterProductsQuerySchema
} = require('../../src/validators/masterProducts.validator');

function getAuthorizationError(allowedRoles, user) {
  const middleware = authorizeRoles(...allowedRoles);
  let captured;

  middleware({ user }, {}, (error) => {
    captured = error;
  });

  return captured;
}

test('authorizeRoles mengizinkan role yang sesuai', () => {
  const error = getAuthorizationError(['superadmin'], { role: 'superadmin' });
  assert.equal(error, undefined);
});

test('authorizeRoles menolak role yang tidak sesuai dengan 403 FORBIDDEN', () => {
  const error = getAuthorizationError(['superadmin'], { role: 'admin' });
  assert.ok(error);
  assert.equal(error.statusCode, 403);
  assert.equal(error.code, 'FORBIDDEN');
  assert.equal(error.message, 'Anda tidak memiliki izin untuk mengakses fitur ini.');
});

test('authorizeRoles memakai fallback admin untuk token lama tanpa role', () => {
  const allowed = getAuthorizationError(['admin'], { id: '1' });
  const denied = getAuthorizationError(['superadmin'], { id: '1' });

  assert.equal(allowed, undefined);
  assert.equal(denied.statusCode, 403);
});

test('createUserSchema menerima data valid dan default role admin', () => {
  const { error, value } = createUserSchema.validate({
    name: 'Admin Baru',
    email: 'Admin.Baru@example.com',
    password: 'rahasia123'
  });

  assert.equal(error, undefined);
  assert.equal(value.role, 'admin');
  assert.equal(value.email, 'admin.baru@example.com');
});

test('createUserSchema menolak role di luar admin/superadmin', () => {
  const { error } = createUserSchema.validate(
    {
      name: 'Admin Baru',
      email: 'admin@example.com',
      password: 'rahasia123',
      role: 'owner'
    },
    { abortEarly: false }
  );

  assert.ok(error);
});

test('createUserSchema menolak nama pendek, email invalid, dan password pendek', () => {
  const { error } = createUserSchema.validate(
    {
      name: 'A',
      email: 'bukan-email',
      password: '123'
    },
    { abortEarly: false }
  );

  assert.ok(error);
  assert.equal(error.details.length >= 3, true);
});

test('updateUserSchema menerima perubahan sebagian dan menolak body kosong', () => {
  const valid = updateUserSchema.validate({ is_active: false });
  const empty = updateUserSchema.validate({});

  assert.equal(valid.error, undefined);
  assert.ok(empty.error);
});

test('listUsersQuerySchema memvalidasi filter role', () => {
  assert.equal(listUsersQuerySchema.validate({ role: 'superadmin' }).error, undefined);
  assert.ok(listUsersQuerySchema.validate({ role: 'owner' }).error);
});

test('createMasterProductSchema menerima data valid dengan default_price 0', () => {
  const { error, value } = createMasterProductSchema.validate({
    name: 'Kaos Sablon Premium',
    category: 'Kaos'
  });

  assert.equal(error, undefined);
  assert.equal(value.default_price, 0);
});

test('createMasterProductSchema menolak harga negatif dan kategori terlalu panjang', () => {
  const negativePrice = createMasterProductSchema.validate({
    name: 'Kaos Sablon Premium',
    default_price: -1
  });
  const longCategory = createMasterProductSchema.validate({
    name: 'Kaos Sablon Premium',
    category: 'x'.repeat(51)
  });

  assert.ok(negativePrice.error);
  assert.ok(longCategory.error);
});

test('createMasterProductSchema menolak nama produk di luar 2-80 karakter', () => {
  assert.ok(createMasterProductSchema.validate({ name: 'A' }).error);
  assert.ok(createMasterProductSchema.validate({ name: 'x'.repeat(81) }).error);
});

test('updateMasterProductSchema menolak body kosong dan menerima is_active', () => {
  assert.ok(updateMasterProductSchema.validate({}).error);
  assert.equal(updateMasterProductSchema.validate({ is_active: false }).error, undefined);
});

test('listMasterProductsQuerySchema mengonversi include_inactive dan default false', () => {
  const defaults = listMasterProductsQuerySchema.validate({});
  const converted = listMasterProductsQuerySchema.validate({ include_inactive: 'true' });

  assert.equal(defaults.error, undefined);
  assert.equal(defaults.value.include_inactive, false);
  assert.equal(converted.error, undefined);
  assert.equal(converted.value.include_inactive, true);
});
