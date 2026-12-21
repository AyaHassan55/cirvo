import {
    getCountries,
    getCountryCallingCode,
    isSupportedCountry,
    parsePhoneNumberFromString,
    validatePhoneNumberLength,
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
    return parsePhoneForCountry(phone, countryCode) !== undefined;
}

export function normalizePhoneDigits(value: string): string {
    return normalizePhoneNumerals(value).replace(/\D/g, "");
}

export function normalizePastedPhone(
    value: string,
    countryCode: string,
): string {
    const normalizedValue = normalizePhoneNumerals(value.trim());
    const digits = normalizePhoneDigits(normalizedValue);
    if (!digits || !isSupportedCountry(countryCode)) {
        return digits;
    }

    let parsedPhone;
    if (normalizedValue.startsWith("+") || digits.startsWith("00")) {
        parsedPhone = parsePhoneNumberFromString(
            digits.startsWith("00") ? `+${digits.slice(2)}` : `+${digits}`,
        );
    } else {
        const nationalPhone = parsePhoneNumberFromString(digits, countryCode);
        if (nationalPhone?.isValid() && nationalPhone.country === countryCode) {
            return digits;
        }

        if (digits.startsWith(getCountryCallingCode(countryCode))) {
            parsedPhone = parsePhoneNumberFromString(`+${digits}`);
        }
    }

    if (parsedPhone?.country === countryCode) {
        return normalizePhoneDigits(parsedPhone.formatNational());
    }

    return digits;
}

export function limitPhoneInputLength(
    value: string,
    countryCode: string,
): string {
    let digits = normalizePhoneDigits(value);
    if (!isSupportedCountry(countryCode)) {
        return digits;
    }

    while (
        digits &&
        validatePhoneNumberLength(digits, countryCode) === "TOO_LONG"
    ) {
        digits = digits.slice(0, -1);
    }

    return digits;
}

export function formatPhoneForBackend(
    phone: string,
    countryCode: string,
): string {
    const parsedPhone = parsePhoneForCountry(phone, countryCode);
    if (!parsedPhone) {
        throw new Error("Invalid phone number");
    }

    return parsedPhone.number;
}

function parsePhoneForCountry(phone: string, countryCode: string) {
    if (!isSupportedCountry(countryCode)) {
        return undefined;
    }

    const normalizedValue = normalizePhoneNumerals(phone.trim());
    const digits = normalizePhoneDigits(normalizedValue);
    if (!digits) {
        return undefined;
    }

    const isInternational =
        normalizedValue.startsWith("+") || digits.startsWith("00");
    const parsedPhone = isInternational
        ? parsePhoneNumberFromString(
              digits.startsWith("00") ? `+${digits.slice(2)}` : `+${digits}`,
          )
        : parsePhoneNumberFromString(digits, countryCode);

    if (parsedPhone?.isValid() && parsedPhone.country === countryCode) {
        return parsedPhone;
    }

    if (!isInternational) {
        const callingCode = getCountryCallingCode(countryCode);
        const internationalDigits = digits.startsWith(callingCode)
            ? digits
            : `${callingCode}${digits}`;
        const internationalPhone = parsePhoneNumberFromString(
            `+${internationalDigits}`,
        );
        if (
            internationalPhone?.isValid() &&
            internationalPhone.country === countryCode
        ) {
            return internationalPhone;
        }
    }

    return undefined;
}

function normalizePhoneNumerals(value: string): string {
    return value.replace(/[٠-٩۰-۹]/g, (digit) => {
        const charCode = digit.charCodeAt(0);
        const zeroCode = charCode >= 0x06f0 ? 0x06f0 : 0x0660;
        return String.fromCharCode(0x30 + charCode - zeroCode);
    });
}
