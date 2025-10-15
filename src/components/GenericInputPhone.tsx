import PhoneInput from "react-phone-number-input";
import "react-phone-number-input/style.css";

interface GenericInputPhoneProps {
    value?: string;
    onChange?: (value: string) => void;
    placeholder?: string;
}

export default function GenericInputPhone({ value, onChange, placeholder = "Ingresa tu número de teléfono" }: GenericInputPhoneProps) {
    const handleChange = (phoneValue: string | undefined) => {
        if (phoneValue) {
            onChange?.(phoneValue);
        }
    };

    return (
        <div className="flex flex-col gap-2">
            <div className="relative">
                <PhoneInput
                    international
                    countryCallingCodeEditable={false}
                    defaultCountry="MX"
                    value={value}
                    onChange={handleChange}
                    placeholder={placeholder}
                    limitMaxLength
                    className="
                        [&>input]:w-full
                        [&>input]:h-11
                        [&>input]:px-3
                        [&>input]:py-2
                        [&>input]:text-sm
                        [&>input]:bg-white
                        dark:[&>input]:bg-default-100
                        [&>input]:text-gray-900
                        dark:[&>input]:text-gray-100
                        [&>input]:border-default-300
                        dark:[&>input]:border-default-100
                        [&>input]:rounded-medium
                        [&>input]:outline-none
                        [&>input]:!border
                        [&>input]:!border-solid
                        focus:[&>input]:!border-default-300
                        dark:focus:[&>input]:!border-default-100
                        [&>input:-webkit-autofill]:!bg-white
                        [&>input:-webkit-autofill:hover]:!bg-white
                        [&>input:-webkit-autofill:focus]:!bg-white
                        [&>input:-webkit-autofill:active]:!bg-white
                        dark:[&>input:-webkit-autofill]:!bg-default-100
                        dark:[&>input:-webkit-autofill:hover]:!bg-default-100
                        dark:[&>input:-webkit-autofill:focus]:!bg-default-100
                        dark:[&>input:-webkit-autofill:active]:!bg-default-100
                        [&>input:-webkit-autofill]:shadow-[inset_0_0_0px_1000px_white]
                        dark:[&>input:-webkit-autofill]:shadow-[inset_0_0_0px_1000px_rgb(39,39,42)]
                        [&>input:-webkit-autofill]:!text-gray-900
                        dark:[&>input:-webkit-autofill]:!text-gray-100
                        [&>input]:placeholder-gray-400
                        dark:[&>input]:placeholder-default-400
                        [&>.PhoneInputCountry]:absolute
                        [&>.PhoneInputCountry]:left-3
                        [&>.PhoneInputCountry]:top-1/2
                        [&>.PhoneInputCountry]:-translate-y-1/2
                        [&>.PhoneInputCountry]:z-10
                        [&>.PhoneInputCountry]:bg-transparent
                        [&>.PhoneInputCountrySelect]:bg-white
                        dark:[&>.PhoneInputCountrySelect]:bg-default-100
                        [&>.PhoneInputCountrySelect]:text-gray-900
                        dark:[&>.PhoneInputCountrySelect]:text-default-100
                        [&>.PhoneInputCountrySelect]:border-none
                        [&>.PhoneInputCountrySelectArrow]:text-gray-500
                        dark:[&>.PhoneInputCountrySelectArrow]:text-default-100
                        [&>input]:pl-16
                    "
                />
            </div>
        </div>
    );
}
