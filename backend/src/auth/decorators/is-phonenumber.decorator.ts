import { registerDecorator, ValidationOptions, ValidatorConstraint, ValidatorConstraintInterface } from 'class-validator';
import { parsePhoneNumberFromString } from 'libphonenumber-js';
import countries from 'i18n-iso-countries';
countries.registerLocale(require('i18n-iso-countries/langs/en.json'));

/* Phone number validation constraint */
@ValidatorConstraint({ async: false })
export class IsPhoneForCountryConstraint implements ValidatorConstraintInterface {
  validate(phone: string, args: any) {
    const dto = args.object as any;
    if (!phone || !dto.country) return false;

    /* Ensure phone contains only digits and optional leading + */
    if (!/^\+?\d+$/.test(phone)) return false;

    /* Convert country name or code to ISO alpha-2 */
    let countryCode = dto.country.toUpperCase();
    if (countryCode.length > 2) {
      countryCode = countries.getAlpha2Code(countryCode, 'en');
      if (!countryCode) return false; 
    }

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
