import {
    registerDecorator,
    ValidationOptions,
    ValidationArguments,
} from 'class-validator';

/* Check if the value is after the specified property (if both are dates) */
export function IsAfterDate(
    property: string,
    validationOptions?: ValidationOptions,
) {
    return function (object: any, propertyName: string) {
        registerDecorator({
            name: 'isAfterDate',
            target: object.constructor,
            propertyName: propertyName,
            options: validationOptions,
            constraints: [property],
            validator: {
                validate(value: any, args: ValidationArguments) {
                    const [relatedPropertyName] = args.constraints;
                    const relatedValue = (args.object as any)[
                        relatedPropertyName
                    ];
                    return (
                        value instanceof Date &&
                        relatedValue instanceof Date &&
                        value > relatedValue
                    );
                },
                defaultMessage(args: any) {
                    const [relatedPropertyName] = args.constraints;
                    return `${args.property} must be after ${relatedPropertyName}`;
                },
            },
        });
    };
}
