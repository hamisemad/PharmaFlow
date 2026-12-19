import { T, useLanguage } from "../../i18n/LanguageProvider";
import { useState } from "react";
import { UserRound, X } from "lucide-react";
import type { CustomerOption } from "./posTypes.ts";

type CustomerSelectorProps = {
  customers: CustomerOption[];
  selectedCustomerId: string | null;
  onSelectCustomer: (customerId: string | null) => void;
};

function CustomerSelector({
  customers,
  selectedCustomerId,
  onSelectCustomer,
}: CustomerSelectorProps) {
    const { t } = useLanguage();
  const [searchTerm, setSearchTerm] = useState("");

  const selectedCustomer = customers.find(
    (customer) => customer.id === selectedCustomerId
  );

  const normalizedSearch = searchTerm.trim().toLowerCase();
  const filteredCustomers = normalizedSearch
    ? customers.filter(
        (customer) =>
          customer.name.toLowerCase().includes(normalizedSearch) ||
          (customer.phone ?? "").includes(normalizedSearch)
      )
    : [];

  const handleSelect = (customerId: string) => {
    onSelectCustomer(customerId);
    setSearchTerm("");
  };

  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <UserRound size={17} className="text-teal-700" />
        <h3 className="text-sm font-semibold text-slate-800"><T text="Customer" /></h3>
        <span className="text-xs text-slate-400"><T text="Optional for cash sales" /></span>
      </div>

      {selectedCustomer && (
        <div className="mb-3 flex items-center justify-between gap-3 rounded-lg bg-teal-50 px-3 py-2.5">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-teal-900">
              {selectedCustomer.name}
            </p>
            {selectedCustomer.phone && (
              <p className="mt-0.5 text-xs text-teal-700">
                {selectedCustomer.phone}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onSelectCustomer(null)}
            aria-label={t("Remove selected customer")}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-teal-700 transition hover:bg-teal-100"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <input
        type="text"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder={selectedCustomer ? t("Search to change customer...") : t("Search customer by name or phone...")}
        autoComplete="off"
        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-teal-500 focus:ring-2 focus:ring-teal-50"
      />

      {normalizedSearch && (
        <div className="mt-2 max-h-40 overflow-y-auto rounded-lg border border-slate-200 bg-white">
          {filteredCustomers.length > 0 ? (
            filteredCustomers.map((customer) => (
              <button
                key={customer.id}
                type="button"
                onClick={() => handleSelect(customer.id)}
                className="flex w-full items-center justify-between gap-3 border-b border-slate-100 px-3 py-2.5 text-left last:border-b-0 hover:bg-teal-50"
              >
                <span className="min-w-0 truncate text-sm font-medium text-slate-800">
                  {customer.name}
                </span>
                {customer.phone && (
                  <span className="shrink-0 text-xs text-slate-500">
                    {customer.phone}
                  </span>
                )}
              </button>
            ))
          ) : (
            <p className="px-3 py-3 text-sm text-slate-500"><T text="No customers found." /></p>
          )}
        </div>
      )}
    </div>
  );
}

export default CustomerSelector;
