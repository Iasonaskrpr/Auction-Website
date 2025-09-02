// is-phone-for-country.decorator.ts
import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import { parsePhoneNumberFromString } from 'libphonenumber-js';

@ValidatorConstraint({ async: false })
export class IsPhoneForCountryConstraint implements ValidatorConstraintInterface {
  validate(phone: string, args: any) {
    const dto = args.object as any;
    const countryCode = dto.country?.toUpperCase();
    if (!phone || !countryCode) return false;

    try {
      const phoneNumber = parsePhoneNumberFromString(phone, countryCode);
      return phoneNumber?.isValid() ?? false;
    } catch {
      return false;
    }
  }

  defaultMessage() {
    return 'Phone number is not valid for the specified country';
  }
}

export function IsPhoneForCountry(validationOptions?: ValidationOptions) {
  return function (object: Object, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName,
      options: validationOptions,
      constraints: [],
      validator: IsPhoneForCountryConstraint,
    });
  };
}
