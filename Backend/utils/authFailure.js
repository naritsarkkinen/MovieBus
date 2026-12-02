const messages = {
  AUTH_DATABASE_READ: 'The server could not read the account database.',
  AUTH_DATABASE_WRITE: 'The server could not save the new account.',
  AUTH_PASSWORD_HASH: 'The server could not prepare the password for storage.',
  AUTH_PASSWORD_VERIFY: 'The server could not complete password verification.',
  AUTH_TOKEN_SIGN: 'The server could not issue a session token. Check the backend JWT configuration.',
  AUTH_SIGNUP_TOKEN: 'Your account was created, but the server could not issue a session token. Try signing in after the server configuration is fixed.'
};

function authFailure(code, cause) {
  const error = new Error(messages[code], { cause });
  error.publicCode = code;
  error.status = 500;
  return error;
}

module.exports = authFailure;
