import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import validator from 'validator';

export function IsValidPostCode(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      name: 'IsValidPostCode',
      target: object.constructor,
      propertyName,
      options: validationOptions,
      validator: {
        validate(value: any, args: ValidationArguments) {
          const country = (args.object as any).Country;
          if (!country || !value) return false;

          // validator.js supports many ISO country codes
          return validator.isPostalCode(value, country.toUpperCase());
        },
        defaultMessage(args: ValidationArguments) {
          return `Invalid postal code for country ${(args.object as any).Country}`;
        },
      },
    });
  };
}
