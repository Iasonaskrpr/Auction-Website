import { useEffect, useState } from "react";
import countries from "i18n-iso-countries";

// Register English locale
import enLocale from "i18n-iso-countries/langs/en.json";
countries.registerLocale(enLocale);

type CountrySelectProps = {
  name: string;
  className?: string;
  value?: string; // controlled value
  onChange?: (value: string) => void;
};

export default function CountrySelect({
  name,
  className,
  value,
  onChange,
}: CountrySelectProps) {
  const [countryList, setCountryList] = useState<{ code: string; name: string }[]>([]);

  useEffect(() => {
    const list = Object.entries(countries.getNames("en", { select: "official" })).map(
      ([code, name]) => ({ code, name })
    );
    setCountryList(list);
  }, []);

  return (
    <select
      name={name}
      className={className}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
    >
      <option value="" disabled>
        Select your country
      </option>
      {countryList.map(({ code, name }) => (
        <option key={code} value={code}>
          {name}
        </option>
      ))}
    </select>
  );
}
