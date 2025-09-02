// is-username.decorator.ts
import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';

@ValidatorConstraint({ async: false })
export class IsUsernameConstraint implements ValidatorConstraintInterface {
  validate(username: string) {
    if (!username) return false;

    // Must be 3-20 characters
    if (username.length < 3 || username.length > 20) return false;

    // Only letters, numbers, underscores, dots, or hyphens
    const regex = /^[a-zA-Z0-9_.-]+$/;
    return regex.test(username);
  }

  defaultMessage() {
    return 'Username must be 3-20 characters and can only contain letters, numbers, underscores, dots, or hyphens';
  }
}

export function IsUsername(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsUsernameConstraint,
    });
  };
}
