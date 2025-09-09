import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

/* Check if value is a valid username or email */
@ValidatorConstraint({ async: false })
export class IsUsernameOrEmailConstraint implements ValidatorConstraintInterface {
  validate(value: string) {
    if (!value) return false;

    /* Username rules */
    const isUsername = /^[a-zA-Z0-9_.-]{3,20}$/.test(value);

    /* Email rules */
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

    return isUsername || isEmail;
  }

  defaultMessage() {
    return 'Identifier must be a valid username (3-20 chars, letters/numbers/_.-) or a valid email';
  }
}

export function IsUsernameOrEmail(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsUsernameOrEmailConstraint,
    });
  };
}
