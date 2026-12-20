import {
    getCountries,
    getCountryCallingCode,
    isSupportedCountry,
    isValidPhoneNumber,
    type CountryCode,
} from "libphonenumber-js";

export interface SupportedPhoneCountry {
    countryCode: CountryCode;
    callingCode: string;
    name: string;
}

export function getSupportedCountries(locale: string): SupportedPhoneCountry[] {
    const countryNames = new Intl.DisplayNames([locale], { type: "region" });

    return getCountries()
        .map((countryCode) => ({
            countryCode,
            callingCode: getCountryCallingCode(countryCode),
            name: countryNames.of(countryCode) ?? countryCode,
        }))
        .sort((left, right) => left.name.localeCompare(right.name, locale));
}

export function isValidPhoneForCountry(phone: string, countryCode: string): boolean {
    return (
        isSupportedCountry(countryCode) &&
        isValidPhoneNumber(phone, countryCode)
    );
}
