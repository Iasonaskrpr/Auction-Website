import { useEffect, useState } from "react";
import countries from "i18n-iso-countries";

// Register English locale
import enLocale from "i18n-iso-countries/langs/en.json";
countries.registerLocale(enLocale);

export default function CountrySelect({ name, className }: { name: string; className?: string }) {
  const [countryList, setCountryList] = useState<{ code: string; name: string }[]>([]);

  useEffect(() => {
    const list = Object.entries(countries.getNames("en", { select: "official" })).map(
      ([code, name]) => ({
        code,
        name,
      })
    );
    setCountryList(list);
  }, []);

  return (
    <select name={name} className={className} defaultValue="">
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