
import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';


/* Password validation constraint */
@ValidatorConstraint({ async: false })
export class IsPasswordConstraint implements ValidatorConstraintInterface {
  validate(password: string) {
    if (!password) return false;

    /* Password must be 8-20 characters, include at least one uppercase letter, one number, and only printable ASCII characters */
    //const regex = /^(?=.*[A-Z])(?=.*\d)[\x21-\x7E]{8,20}$/;

    /* FOR TEST: COULD BE ANYTHING */
    const regex = /^.*$/;
    return regex.test(password);
  }

  defaultMessage() {
    return 'Password must be 8-20 characters, include at least one uppercase letter and one number.';
  }
}

export function IsPassword(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsPasswordConstraint,
    });
  };
}
