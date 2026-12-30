const test = require('node:test');
const assert = require('node:assert/strict');

const { forgotPasswordSchema, resetPasswordSchema } = require('../../src/validators/auth.validator');
const { resetUserPasswordSchema } = require('../../src/validators/users.validator');

test('forgotPasswordSchema menerima email valid dan menormalisasi lowercase', () => {
  const { error, value } = forgotPasswordSchema.validate({ email: 'ADMIN@Sevenluck.com' });
  assert.equal(error, undefined);
  assert.equal(value.email, 'admin@sevenluck.com');
});

test('forgotPasswordSchema menolak email kosong/tidak valid', () => {
  const missing = forgotPasswordSchema.validate({});
  assert.ok(missing.error);

  const invalid = forgotPasswordSchema.validate({ email: 'bukan-email' });
  assert.ok(invalid.error);
});

test('resetPasswordSchema menerima token dan password baru valid', () => {
  const { error, value } = resetPasswordSchema.validate({
    token: 'a'.repeat(64),
    new_password: 'rahasia123'
  });
  assert.equal(error, undefined);
  assert.equal(value.new_password, 'rahasia123');
});

test('resetPasswordSchema menolak token kosong dan password terlalu pendek', () => {
  const missingToken = resetPasswordSchema.validate({ new_password: 'rahasia123' });
  assert.ok(missingToken.error);

  const shortPassword = resetPasswordSchema.validate({
    token: 'a'.repeat(64),
    new_password: '123'
  });
  assert.ok(shortPassword.error);
  assert.match(
    shortPassword.error.details.map((d) => d.message).join(' '),
    /minimal 6 karakter/i
  );
});

test('resetUserPasswordSchema (superadmin reset) mewajibkan password baru min 6 karakter', () => {
  const ok = resetUserPasswordSchema.validate({ new_password: 'admin123' });
  assert.equal(ok.error, undefined);

  const bad = resetUserPasswordSchema.validate({ new_password: '123' });
  assert.ok(bad.error);
});
