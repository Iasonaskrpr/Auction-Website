import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface, ValidationArguments } from 'class-validator';

/* Username validation constraint */
@ValidatorConstraint({ async: false })
export class IsUsernameConstraint implements ValidatorConstraintInterface {
  validate(value: any, args: ValidationArguments) {
    if (!value) return false;

    /* Check if the value is an array */
    if (Array.isArray(value)) {
      return value.every((username) => this.isValidUsername(username));
    }

    /* Check if the value is a string */
    return this.isValidUsername(value);
  }

  /* Check if the username is valid */
  private isValidUsername(username: string) {
    if (!username) return false;
    if (username.length < 3 || username.length > 20) return false;
    const regex = /^[a-zA-Z0-9_.-]+$/;
    return regex.test(username);
  }

  defaultMessage(args: ValidationArguments) {
    return 'Username must be 3-20 characters and can only contain letters, numbers, underscores, dots, or hyphens';
  }
}

export function IsUsername(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsUsernameConstraint,
    });
  };
}
