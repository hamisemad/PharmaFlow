import { T } from "../../i18n/LanguageProvider";
import type { Customer } from "../../types/customer";
import { Phone, MapPin, Pencil, User } from "lucide-react";

type CustomerProfileProps = {
  customer: Customer;
  onEdit?: () => void;
};

function CustomerProfile({ customer, onEdit }: CustomerProfileProps) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 text-start dark:border-slate-800 dark:bg-slate-900">
      {/* Profile Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-emerald-950/70 dark:text-emerald-300">
            <User size={28} />
          </div>

          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-slate-100">
              {customer.name}
            </h2>

            <p className="text-sm text-gray-500 dark:text-slate-300">
              <T text="Customer Profile" />
            </p>
          </div>
        </div>

        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Pencil size={16} />
            <T text="Edit" />
          </button>
        )}
      </div>

      {/* Contact Information */}
      <div className="mt-6 space-y-4">
        {customer.phone && (
          <div className="flex items-center gap-3">
            <Phone size={18} className="text-gray-400 dark:text-slate-400" />

            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                <T text="Phone Number" />
              </p>

              <a
                href={`tel:${customer.phone}`}
                dir="ltr"
                className="inline-block text-sm font-medium text-gray-800 hover:text-blue-600 dark:text-slate-100 dark:hover:text-emerald-400"
              >
                {customer.phone}
              </a>
            </div>
          </div>
        )}

        {customer.address && (
          <div className="flex items-center gap-3">
            <MapPin size={18} className="text-gray-400 dark:text-slate-400" />

            <div>
              <p className="text-xs text-gray-500 dark:text-slate-400">
                <T text="Address" />
              </p>

              <p className="text-sm font-medium text-gray-800 dark:text-slate-100">
                {customer.address}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Notes */}
      {customer.notes && (
        <div className="mt-6 border-t border-gray-100 pt-5 dark:border-slate-800">
          <h3 className="mb-2 text-sm font-medium text-gray-700 dark:text-slate-200">
            <T text="Notes" />
          </h3>

          <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-600 dark:text-slate-300">
            {customer.notes}
          </p>
        </div>
      )}
    </div>
  );
}

export default CustomerProfile;