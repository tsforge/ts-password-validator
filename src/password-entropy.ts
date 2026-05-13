import { assertSchema, PasswordCommand } from './commands';
import { defaultEntropyCalculator, defaultPasswordValidator } from './defaults';

export const getPasswordEntropy = (password: string): number => {
  assertSchema(PasswordCommand.schema, password, 'password');
  return defaultEntropyCalculator.calculate(password);
};

export const validatePasswordEntropy = (password: string): boolean => {
  assertSchema(PasswordCommand.schema, password, 'password');
  return defaultPasswordValidator.validate(password);
};
